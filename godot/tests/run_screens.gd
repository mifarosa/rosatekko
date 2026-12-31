extends SceneTree
## godot --headless --path godot --script res://tests/run_screens.gd
## Opens every screen at several sizes and plays whole rounds by pressing the real buttons.
## Exits with 1 when something is off screen or a round never ends.

const SIZES: Array[Vector2i] = [Vector2i(390, 844), Vector2i(360, 640), Vector2i(768, 1024)]
## A rack tile overshoots a little and tilted tiles stick out of their own box.
const SLACK := 24.0

var failed := 0
var main: Control


func _initialize() -> void:
	Store.path = "user://test.cfg"
	await process_frame
	main = (load("res://scenes/main.tscn") as PackedScene).instantiate()
	root.add_child(main)
	for size: Vector2i in SIZES:
		root.size = size
		await check_pages(size)
		await check_table(size)
	DirAccess.remove_absolute(Store.path)
	print("Results: %d failed" % failed)
	quit(1 if failed > 0 else 0)


func fail(label: String) -> void:
	failed += 1
	printerr("FAIL %s" % label)


func wait(seconds: float) -> void:
	await create_timer(seconds).timeout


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

		Engine.time_scale = 10
		var turns := 0
		while table._state.phase != GameState.Phase.OVER and turns < 1500:
			act(table)
			turns += 1
			await wait(0.4)
		Engine.time_scale = 1
		if table._state.phase != GameState.Phase.OVER:
			fail("a round with %d rivals never ended at %s" % [rivals, size])
			continue
		await wait(1.2)
		check_on_screen("round result at %s" % size)
		if not table._sheet is RoundResult:
			fail("no result after the round at %s" % size)


## Does what a player would do next, through the same signals a finger triggers.
func act(table: TableScreen) -> void:
	var picker := table._sheet as SuitPicker
	if picker:
		picker.picked.emit(Tiles.Suit.NAZAR)
	elif table._knock.visible:
		table._knock.pressed.emit()
	elif not table._is_my_turn():
		return
	elif table._moves.is_empty():
		var way_out: BaseButton = table._stock if table._pass.visible == false else table._pass
		way_out.pressed.emit()
	elif table._picked != Tiles.NO_TILE:
		var corner := 0 if table._moves.has(Vector2i(table._picked, 0)) else 1
		table._corners[corner].pressed.emit()
	else:
		var view: TileView = table._hand_views[table._moves[0].x]
		view.pressed.emit()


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
