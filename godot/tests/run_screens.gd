extends Node
## godot --headless --path godot res://tests/run_screens.tscn
## Opens every screen at several sizes and plays whole rounds by touching the real buttons.
## Exits with 1 when the engine reports an error, something is off screen, or a round never ends.

const SIZES: Array[Vector2i] = [Vector2i(390, 844), Vector2i(360, 640), Vector2i(768, 1024)]
## A rack tile overshoots a little and tilted tiles stick out of their own box.
const SLACK := 24.0

var failed := 0
var main: Control
var errors := ErrorCounter.new()


## Godot exits with 0 even after script errors, so they are counted here.
class ErrorCounter extends Logger:
	var count := 0

	func _log_error(_function: String, _file: String, _line: int, _code: String, _rationale: String, _editor_notify: bool, error_type: int, _backtraces: Array[ScriptBacktrace]) -> void:
		if error_type != ERROR_TYPE_WARNING:
			count += 1


func _ready() -> void:
	OS.add_logger(errors)
	Store.path = "user://test.cfg"
	main = (load("res://scenes/main.tscn") as PackedScene).instantiate()
	add_child(main)
	for size: Vector2i in SIZES:
		get_window().size = size
		await check_pages(size)
		await check_table(size)
		if failed > 0:
			break
	DirAccess.remove_absolute(Store.path)
	OS.remove_logger(errors)
	print("Results: %d checks failed, %d engine errors" % [failed, errors.count])
	get_tree().quit(1 if failed + errors.count > 0 else 0)


func fail(label: String) -> void:
	failed += 1
	printerr("FAIL %s" % label)


func wait(seconds: float) -> void:
	await get_tree().create_timer(seconds).timeout


func check_pages(size: Vector2i) -> void:
	for screen: String in ["show_home", "show_setup", "show_rules", "show_settings"]:
		main.call(screen)
		await wait(0.1)
		check_on_screen("%s at %s" % [screen, size])


func check_table(size: Vector2i) -> void:
	for rivals: int in [1, 3]:
		var setup := {"rivals": rivals, "level": Bot.Level.HARD, "length": Scoring.Length.LONG}
		main.call("show_table", setup, Rules.start_round(rivals + 1, 7 * rivals + size.x))
		var table := main.get("_screen") as TableScreen
		await wait(1.0)
		check_on_screen("table with %d rivals at %s" % [rivals, size])
		check_message(table, size)

		Engine.time_scale = 10
		var turns := 0
		while table._state.phase != GameState.Phase.OVER and turns < 600:
			act(table)
			check_message(table, size)
			turns += 1
			await wait(0.4)
		Engine.time_scale = 1
		if table._state.phase != GameState.Phase.OVER:
			fail("a round with %d rivals never ended at %s" % [rivals, size])
			return
		await wait(1.2)
		check_on_screen("round result at %s" % size)
		if not table._sheet is RoundResult:
			fail("no result after the round at %s" % size)
			continue
		# The last button of the sheet leads back to the menu.
		touch(table._sheet.content.get_child(-1) as Control)
		await wait(0.2)
		if not main.get("_screen") is HomeScreen:
			fail("the way home does not work at %s" % size)


## Does what a player would do next, by touching the screen.
func act(table: TableScreen) -> void:
	if table._sheet is SuitPicker:
		var suits := table._sheet.content.get_child(1)
		touch(suits.get_child(Tiles.Suit.NAZAR) as Control)
	elif table._knock.visible:
		touch(table._knock)
	elif not table._is_my_turn():
		return
	elif table._moves.is_empty():
		touch(table._pass if table._pass.visible else table._stock)
	elif table._picked != Tiles.NO_TILE:
		touch(table._corners[0 if table._moves.has(Vector2i(table._picked, 0)) else 1])
	else:
		touch(table._hand_views[table._moves[0].x])


## A tap on the left part of a control; on a full rack the next tile covers the right part.
func touch(control: Control) -> void:
	var spot := control.get_global_transform() * (control.size * Vector2(0.2, 0.5))
	var move := InputEventMouseMotion.new()
	move.position = spot
	move.global_position = spot
	get_viewport().push_input(move, true)
	for is_down: bool in [true, false]:
		var tap := InputEventMouseButton.new()
		tap.button_index = MOUSE_BUTTON_LEFT
		tap.pressed = is_down
		tap.position = spot
		tap.global_position = spot
		get_viewport().push_input(tap, true)


func check_message(table: TableScreen, size: Vector2i) -> void:
	var message := table._message
	if message.get_global_rect().end.y > table._layout.rack.position.y:
		fail("the message runs into the rack at %s" % size)
	if message.get_visible_line_count() < message.get_line_count():
		fail("the message is cut off at %s: %s" % [size, message.text])


func check_on_screen(label: String) -> void:
	var screen := main.get_viewport_rect().grow(SLACK)
	for node: Node in main.find_children("*", "Control", true, false):
		var control := node as Control
		if not control.is_visible_in_tree() or is_in_scroll(control):
			continue
		if not screen.encloses(control.get_global_rect()):
			fail("%s: %s is off screen at %s" % [label, control.get_class(), control.get_global_rect()])


func is_in_scroll(control: Control) -> bool:
	var parent := control.get_parent()
	while parent:
		if parent is ScrollContainer:
			return true
		parent = parent.get_parent()
	return false
