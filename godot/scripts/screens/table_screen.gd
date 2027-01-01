class_name TableScreen
extends Control
## The okey table: shows the current state, and turns taps into actions.

signal left
## The match to resume later, or null once it is over.
signal progressed(state: GameState)
signal match_ended(won: bool)

const TILTS: Array[float] = [-3.0, 2.5, -1.5, 3.5, 1.0]
const FLIGHT_TILE := 34.0
const FLIGHT_TIME := 0.38
const NOWHERE := -1

var _setup: Dictionary
var _start: GameState
var _runner: TableRunner
var _state: GameState
var _layout: TableLayout
var _moves: Array[Vector2i] = []

## The tapped tile that still needs a corner, a colour, or both.
var _picked := Tiles.NO_TILE
var _picked_corner := NOWHERE

var _scenery := Drawing.new(_draw_scenery)
var _racks := Drawing.new(_draw_racks)
var _front := Drawing.new(_draw_front)
var _back := Ui.back_button(Palette.INK)
var _progress := Ui.label("", 16, Palette.INK, Palette.bold_font())
var _corners: Array[DrawnButton] = []
var _glows: Array[Drawing] = []
var _spoons: Array[TextureRect] = []
var _stock := DrawnButton.new(_draw_stock)
var _message := Ui.paragraph("", 17, Palette.IVORY, Palette.bold_font())
var _pass := Ui.button("", Palette.IVORY, Palette.IVORY_SHADE, Palette.INK, Palette.bold_font(), 16, 52)
var _knock := Ui.button("Masaya vur", Palette.RED, Palette.RED_DARK, Palette.IVORY, Palette.bold_font(), 18, 60)
var _hand_layer := Control.new()
var _corner_layer := Control.new()
var _flight_layer := Control.new()
## Views by tile id.
var _hand_views := {}
var _corner_views := {}
var _sheet: Sheet
## Running wobble animations by control.
var _nudges := {}
var _was_my_turn := false


func _init(setup: Dictionary, start: GameState, auto_knock: bool) -> void:
	_setup = setup
	_start = start
	_runner = TableRunner.new(setup, auto_knock)
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	clip_contents = true


## Children are added back to front.
func _ready() -> void:
	for picture: Drawing in [_scenery, _racks]:
		_add_layer(picture)
	add_child(_back)
	add_child(_progress)
	for corner: int in range(2):
		_add_corner(corner)
	add_child(_stock)
	add_child(_message)
	add_child(_pass)
	add_child(_knock)
	_add_layer(_hand_layer)
	_add_layer(_front)
	_add_layer(_corner_layer)
	for corner: int in range(2):
		_add_spoon()
	_add_layer(_flight_layer)

	_message.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	# Without clipping, the label insists on the height it needed before it got its real width.
	_message.clip_text = true
	_progress.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	_progress.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_knock.icon = Art.glyph("knock", Palette.IVORY, Palette.RED)
	_knock.add_theme_constant_override("icon_max_width", 34)
	Ui.describe(_back, "Ana ekrana dön")

	_back.pressed.connect(left.emit)
	_stock.pressed.connect(_on_stock_pressed)
	_pass.pressed.connect(_on_pass_pressed)
	_knock.pressed.connect(_on_knock_pressed)
	resized.connect(_arrange)

	add_child(_runner)
	_runner.stepped.connect(_on_stepped)
	_runner.begin(_start)


func _add_layer(layer: Control) -> void:
	layer.mouse_filter = Control.MOUSE_FILTER_IGNORE
	layer.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(layer)


func _add_corner(corner: int) -> void:
	var button := DrawnButton.new(func(canvas: Control) -> void: _draw_corner(canvas, corner))
	button.pressed.connect(_on_corner_pressed.bind(corner))
	var glow := Drawing.new(_draw_glow)
	glow.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	glow.modulate.a = 0
	button.add_child(glow)
	add_child(button)
	_corners.append(button)
	_glows.append(glow)


## A teaspoon lies across the top of a closed corner; the tile's colour and name stay readable.
func _add_spoon() -> void:
	var spoon := TextureRect.new()
	spoon.texture = Art.spoon_across()
	spoon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	spoon.mouse_filter = Control.MOUSE_FILTER_IGNORE
	spoon.rotation_degrees = -14
	spoon.visible = false
	add_child(spoon)
	_spoons.append(spoon)


# --- What the player does ---


func _on_tile_pressed(tile: int) -> void:
	if not _is_my_turn():
		return
	if tile == _picked:
		_clear_pick()
		_refresh()
		return
	var options := _moves.filter(func(move: Vector2i) -> bool: return move.x == tile)
	if options.size() == 1:
		_choose_corner(tile, options[0].y)
	elif options.size() > 1:
		_picked = tile
		_picked_corner = NOWHERE
		_refresh()


func _on_corner_pressed(corner: int) -> void:
	if _picked != Tiles.NO_TILE and _moves.has(Vector2i(_picked, corner)):
		_choose_corner(_picked, corner)


func _choose_corner(tile: int, corner: int) -> void:
	if not Tiles.is_suitless(tile):
		_throw(tile, corner)
		return
	_picked = tile
	_picked_corner = corner
	_refresh()
	var picker := SuitPicker.new(tile, _state.hands[0])
	picker.picked.connect(func(suit: int) -> void: _throw(tile, corner, suit))
	picker.cancelled.connect(func() -> void:
		_clear_pick()
		_refresh()
	)
	_show_sheet(picker)


func _throw(tile: int, corner: int, suit: int = Tiles.Suit.NONE) -> void:
	Feedback.tap()
	_clear_pick()
	_runner.play(tile, corner, suit)


func _on_stock_pressed() -> void:
	_clear_pick()
	_runner.draw()


func _on_pass_pressed() -> void:
	_clear_pick()
	_runner.pass_turn()


func _on_knock_pressed() -> void:
	Feedback.warn()
	_runner.knock()


func _clear_pick() -> void:
	_picked = Tiles.NO_TILE
	_picked_corner = NOWHERE
	_show_sheet(null)


func _show_sheet(sheet: Sheet) -> void:
	if _sheet:
		_sheet.queue_free()
	_sheet = sheet
	if sheet:
		add_child(sheet)


# --- What the table does ---


func _on_stepped(step: Step) -> void:
	var is_new_round := step.previous == null
	_state = step.state
	if _layout == null:
		_layout = TableLayout.new(get_viewport_rect().size, Ui.insets(self))
	if is_new_round:
		_clear_pick()
		_clear_tiles()
	_refresh()
	_update_hand(is_new_round)
	_update_corner_tiles(step)
	_launch_flights(step)
	if is_new_round:
		_arrange()

	Feedback.play_step(step)
	_buzz_for(step)
	var match_over := Scoring.is_match_over(_state, _setup["length"])
	progressed.emit(null if match_over else _state)
	if _state.phase == GameState.Phase.OVER:
		if match_over and not is_new_round:
			match_ended.emit(Scoring.match_winner(_state) == 0)
		_show_result()


func _show_result() -> void:
	var result := RoundResult.new(_state, _setup["length"])
	result.next_pressed.connect(_runner.next_round)
	result.left.connect(left.emit)
	_show_sheet(result)


func _is_my_turn() -> bool:
	return _state.turn == 0 and _state.phase != GameState.Phase.OVER


## Brings buttons, texts and highlights in line with the state and the picked tile.
func _refresh() -> void:
	var my_turn := _is_my_turn()
	_moves = Rules.legal_moves(_state)
	if not my_turn:
		_moves.clear()
	var choosing := _picked != Tiles.NO_TILE and _picked_corner == NOWHERE

	for corner: int in range(2):
		var inviting := choosing and _moves.has(Vector2i(_picked, corner))
		_corners[corner].disabled = not inviting
		_corners[corner].queue_redraw()
		_set_glow(_glows[corner], inviting)
		_spoons[corner].visible = _is_closed(corner)
		Ui.describe(_corners[corner], Texts.CORNERS[corner] + (", kapalı" if _is_closed(corner) else ""))

	_stock.disabled = not (my_turn and Rules.can_draw(_state))
	_stock.queue_redraw()
	_set_nudge(_stock, not _stock.disabled and _moves.is_empty())
	Ui.describe(_stock, "Ortadan taş çek, %d taş var" % _state.stock.size())

	_knock.visible = _state.knock_owed_by == 0
	_set_nudge(_knock, _knock.visible)
	_pass.visible = my_turn and Rules.can_pass(_state) and not _knock.visible
	_pass.text = "Taşı tut" if _state.phase == GameState.Phase.DRAWN else "Geç"
	_message.text = _message_text(choosing)
	_arrange_controls()

	_progress.visible = _setup["length"] == Scoring.Length.LONG
	_progress.text = "%d. el, cezan %d" % [_state.round_number, _state.scores[0]]
	_scenery.queue_redraw()
	_racks.queue_redraw()
	_update_highlights()


func _update_highlights() -> void:
	var my_turn := _is_my_turn()
	for tile: int in _hand_views:
		var view: TileView = _hand_views[tile]
		var playable := _can_play(tile)
		view.disabled = not playable
		view.dimmed = my_turn and not playable
		view.selected = tile == _picked
		# A picked tile rises in front of the shelf above it.
		view.z_index = 1 if view.selected else 0
	_place_hand(false)


func _can_play(tile: int) -> bool:
	return _moves.any(func(move: Vector2i) -> bool: return move.x == tile)


func _is_closed(corner: int) -> bool:
	return _state.closed_for[corner] != GameState.NOBODY


func _message_text(choosing: bool) -> String:
	if _state.phase == GameState.Phase.OVER:
		return ""
	if _state.knock_owed_by == 0:
		return "Tek taşın kaldı, unutma!"
	var last := ""
	for event: Dictionary in _runner.step.events:
		var line := Texts.event_line(event)
		if line != "":
			last = line
	if _state.turn != 0:
		return last if last != "" else "Sıra komşuda."
	if choosing:
		return "Hangi köşeye atacaksın?"
	if _state.phase == GameState.Phase.DRAWN:
		return "Çektiğin taş uyuyor. At ya da tut."
	if _state.phase == GameState.Phase.BONUS:
		return "Çift yaptın! Bir taş daha atabilirsin."
	var prompt := "Sıra sende."
	if _moves.is_empty():
		prompt = "Uygun taşın yok, ortadan çek." if Rules.can_draw(_state) else "Atacak taş yok, geç."
	return "%s %s" % [last, prompt] if last != "" else prompt


func _buzz_for(step: Step) -> void:
	var my_turn := _is_my_turn()
	var got_penalty := step.events.any(func(event: Dictionary) -> bool:
		return event["type"] == Step.Event.DREW and event["seat"] == 0 and event["reason"] != Step.Reason.TURN
	)
	if got_penalty:
		Feedback.warn()
	elif my_turn and not _was_my_turn:
		Feedback.tap()
	_was_my_turn = my_turn


# --- Tiles ---


func _clear_tiles() -> void:
	for view: TileView in _hand_views.values() + _corner_views.values():
		view.queue_free()
	_hand_views.clear()
	_corner_views.clear()


func _update_hand(is_deal: bool) -> void:
	var hand: Array = _state.hands[0]
	for tile: int in _hand_views.keys():
		if not hand.has(tile):
			_hand_views[tile].queue_free()
			_hand_views.erase(tile)
	for tile: int in hand:
		if not _hand_views.has(tile):
			var view := TileView.new(tile, _layout.tile_width)
			view.pressed.connect(_on_tile_pressed.bind(tile))
			_hand_layer.add_child(view)
			view.place(_layout.stock.get_center() - view.size / 2)
			_hand_views[tile] = view
	_update_highlights()
	if is_deal:
		_place_hand(true)


## Sends every tile to its place on the rack. On a deal they leave the stock one after another.
func _place_hand(is_deal: bool) -> void:
	var order := _hand_views.keys()
	order.sort_custom(_comes_before)
	var slots := _layout.rack_slots(order.size())
	for i: int in range(order.size()):
		var tile: int = order[i]
		var view: TileView = _hand_views[tile]
		var lift := 0.0
		if tile == _picked:
			lift = TableLayout.PLAYABLE_LIFT * 2
		elif _can_play(tile):
			lift = TableLayout.PLAYABLE_LIFT
		_hand_layer.move_child(view, i)
		view.glide_to(slots[i] - Vector2(0, lift), i * 0.035 if is_deal else 0.0)


## Rack order: by colour, then number, specials after the numbers, suitless tiles last.
## Tile ids already run in exactly that order.
static func _comes_before(a: int, b: int) -> bool:
	return a < b


## Shows the last two tiles of each corner; the one just played flies in from its owner.
func _update_corner_tiles(step: Step) -> void:
	var shown := {}
	for corner: int in range(2):
		for tile: int in _state.piles[corner].slice(-2):
			shown[tile] = corner
	for tile: int in _corner_views.keys():
		if not shown.has(tile):
			_corner_views[tile].queue_free()
			_corner_views.erase(tile)

	var played := step.find(Step.Event.PLAYED)
	for tile: int in shown:
		var corner: int = shown[tile]
		if not _corner_views.has(tile):
			_corner_views[tile] = _add_corner_tile(tile, corner)
			if not played.is_empty() and played["tile"] == tile:
				_fly_in(_corner_views[tile], played["seat"], step)
		if tile == _state.top(corner):
			_corner_views[tile].chosen_suit = _state.suits[corner]


func _add_corner_tile(tile: int, corner: int) -> TileView:
	var view := TileView.new(tile, _layout.corner_tile_width)
	view.mouse_filter = Control.MOUSE_FILTER_IGNORE
	view.set_meta("corner", corner)
	_corner_layer.add_child(view)
	view.place(_layout.corner_tile_center(corner) - view.size / 2, _tilt_of(tile))
	return view


func _fly_in(view: TileView, seat: int, step: Step) -> void:
	if seat != 0:
		view.fly_from(_layout.seat_center(seat, _state.seat_count()), 0.3, _tilt_of(view.tile))
		return
	var before: Array = step.previous.hands[0].duplicate()
	before.sort_custom(_comes_before)
	var slot: Vector2 = _layout.rack_slots(before.size())[before.find(view.tile)]
	var from := slot + TilePainter.tile_size(_layout.tile_width) / 2
	view.fly_from(from, _layout.tile_width / _layout.corner_tile_width, _tilt_of(view.tile))


func _tilt_of(tile: int) -> float:
	return TILTS[tile % TILTS.size()]


## Face-down tiles crossing the table when neighbours draw or everyone hands one on.
func _launch_flights(step: Step) -> void:
	var count := _state.seat_count()
	for event: Dictionary in step.events:
		if event["type"] == Step.Event.DREW and event["seat"] != 0:
			for i: int in range(event["tiles"].size()):
				_launch(_layout.stock.get_center(), _layout.seat_center(event["seat"], count), 0.12 + i * 0.11)
		elif event["type"] == Step.Event.HANDED_OFF:
			for seat: int in range(count):
				_launch(_layout.seat_center(seat, count), _layout.seat_center(_state.next_seat(seat), count), 0.12)


func _launch(from: Vector2, to: Vector2, delay: float) -> void:
	var tile := Drawing.new(func(canvas: Control) -> void: TilePainter.back(canvas, Vector2.ZERO, FLIGHT_TILE))
	tile.size = TilePainter.tile_size(FLIGHT_TILE)
	tile.pivot_offset = tile.size / 2
	tile.position = from - tile.size / 2
	tile.rotation_degrees = -7
	tile.visible = false
	_flight_layer.add_child(tile)
	var flight := tile.create_tween()
	flight.tween_interval(delay)
	flight.tween_callback(tile.show)
	flight.tween_property(tile, "position", to - tile.size / 2, FLIGHT_TIME).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_IN_OUT)
	flight.parallel().tween_property(tile, "rotation_degrees", 7.0, FLIGHT_TIME)
	flight.tween_callback(tile.queue_free)


# --- Places and pictures ---


## Puts everything where it belongs for the current screen size.
func _arrange() -> void:
	if _state == null:
		return
	_layout = TableLayout.new(get_viewport_rect().size, Ui.insets(self))
	_back.position = _layout.bar.position - Vector2(6, 2)
	_back.size = Vector2(48, 48)
	_progress.position = _layout.bar.position + Vector2(60, 0)
	_progress.size = _layout.bar.size - Vector2(60, 0)
	for corner: int in range(2):
		_corners[corner].position = _layout.corners[corner].position
		_corners[corner].size = _layout.corners[corner].size
		_arrange_spoon(_spoons[corner], _layout.corners[corner], corner)
	_stock.position = _layout.stock.position
	_stock.size = _layout.stock.size + Vector2(0, 8)
	_arrange_controls()

	for tile: int in _hand_views:
		_hand_views[tile].set_width(_layout.tile_width)
	for tile: int in _corner_views:
		var view: TileView = _corner_views[tile]
		view.set_width(_layout.corner_tile_width)
		view.place(_layout.corner_tile_center(view.get_meta("corner")) - view.size / 2, _tilt_of(tile))
	_place_hand(_runner.step.previous == null)
	for picture: Drawing in [_scenery, _racks, _front]:
		picture.queue_redraw()


func _arrange_spoon(spoon: TextureRect, box: Rect2, corner: int) -> void:
	var width := box.size.x * 1.02
	spoon.size = Vector2(width, width * 0.26)
	spoon.pivot_offset = spoon.size / 2
	spoon.position = _layout.corner_tile_center(corner) - Vector2(0, box.size.y * 0.17) - spoon.size / 2


## The strip above the rack: the message, and the knock or pass button beside it.
func _arrange_controls() -> void:
	var strip := _layout.controls.grow_individual(-4, 0, -4, 0)
	var room := strip.size.x
	for button: Button in [_pass, _knock]:
		if button.visible:
			button.size = button.get_combined_minimum_size()
			button.position = Vector2(strip.end.x - button.size.x, strip.get_center().y - button.size.y / 2)
			room = button.position.x - strip.position.x - 12
	var is_alone := room == strip.size.x
	_message.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER if is_alone else HORIZONTAL_ALIGNMENT_LEFT
	_message.position = strip.position
	_message.size = Vector2(room, strip.size.y)


func _draw_scenery(canvas: Control) -> void:
	Scenery.room(canvas, _layout.screen, _layout.table_y)
	Scenery.woven_star(canvas, _layout.star_center, _layout.star_radius)
	Scenery.rival_faces(canvas, _state, _layout.rivals)
	Scenery.table_edge(canvas, _layout.screen.x, _layout.table_y)
	Scenery.rack_back(canvas, _layout.rack)


func _draw_racks(canvas: Control) -> void:
	Scenery.rival_racks(canvas, _state, _layout.rivals, _setup["length"] == Scoring.Length.LONG)


func _draw_front(canvas: Control) -> void:
	Scenery.rack_lips(canvas, _layout.rack)


func _draw_corner(canvas: Control, corner: int) -> void:
	var closed := _is_closed(corner)
	Scenery.corner(canvas, canvas.size, "Kapalı" if closed else Texts.CORNERS[corner], closed)


func _draw_stock(canvas: Control) -> void:
	TilePainter.text(canvas, "Orta", Vector2(canvas.size.x / 2, 12 - TableLayout.CORNER_LABEL), 21, Palette.IVORY)
	Scenery.stock(canvas, canvas.size.x, _state.stock.size())


func _draw_glow(canvas: Control) -> void:
	var ring := TilePainter.box(Palette.IVORY, 14)
	ring.draw_center = false
	ring.border_color = Palette.IVORY
	ring.set_border_width_all(5)
	canvas.draw_style_box(ring, Scenery.corner_tray(canvas.size))


func _set_glow(glow: Drawing, active: bool) -> void:
	if active == _nudges.has(glow):
		return
	if not active:
		_stop_nudge(glow)
		glow.modulate.a = 0
		return
	glow.modulate.a = 1
	var pulse := glow.create_tween().set_loops().set_trans(Tween.TRANS_QUAD).set_ease(Tween.EASE_IN_OUT)
	pulse.tween_property(glow, "modulate:a", 0.45, 0.52)
	pulse.tween_property(glow, "modulate:a", 1.0, 0.52)
	_nudges[glow] = pulse


## Wobbles a control every now and then so that it catches the eye.
func _set_nudge(control: Control, active: bool) -> void:
	if active == _nudges.has(control):
		return
	if not active:
		_stop_nudge(control)
		control.rotation = 0
		return
	var wobble := control.create_tween().set_loops()
	wobble.tween_callback(func() -> void: control.pivot_offset = control.size / 2)
	wobble.tween_property(control, "rotation_degrees", -5.0, 0.09)
	wobble.tween_property(control, "rotation_degrees", 5.0, 0.16)
	wobble.tween_property(control, "rotation_degrees", 0.0, 0.09)
	wobble.tween_interval(0.52)
	_nudges[control] = wobble


func _stop_nudge(control: Control) -> void:
	var running: Tween = _nudges[control]
	running.kill()
	_nudges.erase(control)
