class_name HomeScreen
extends Control
## The name of the game is a finished rack; the menu is a run of long tiles.

signal resume_pressed
signal new_pressed
signal rules_pressed
signal settings_pressed

## Letter and suit for each tile. The last tile of the first word carries the okey star instead.
const TITLE: Array[Array] = [
	[["Ç", Tiles.Suit.CAY], ["A", Tiles.Suit.KAHVE], ["T", Tiles.Suit.NAZAR], ["", Tiles.Suit.NONE]],
	[["K", Tiles.Suit.NAZAR], ["A", Tiles.Suit.SIMIT], ["P", Tiles.Suit.CAY], ["I", Tiles.Suit.KAHVE]],
]
const GAP := 6.0
const PADDING := 16.0
const MENU_WIDTH := 340.0

var _picture := Drawing.new(_draw_table)
var _tagline := Ui.paragraph("Komşular çat kapı geldi, masa kuruldu.", 19, Palette.IVORY, Palette.bold_font())
var _menu := VBoxContainer.new()
var _stats := Ui.label("", 16, Palette.IVORY)
var _tile := 0.0
var _rack := Rect2()


func _init(can_resume: bool, stats: Dictionary) -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_picture.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(_picture)
	_tagline.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(_tagline)

	_menu.add_theme_constant_override("separation", 12)
	if can_resume:
		_add_item("Devam et", Tiles.Suit.NAZAR, resume_pressed)
	_add_item("Yeni oyun", Tiles.Suit.CAY, new_pressed)
	_add_item("Nasıl oynanır?", Tiles.Suit.KAHVE, rules_pressed)
	_add_item("Ayarlar", Tiles.Suit.KAHVE, settings_pressed)
	add_child(_menu)

	if stats["played"] > 0:
		_stats.text = "%d oyunda %d galibiyet" % [stats["played"], stats["won"]]
	_stats.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	add_child(_stats)


func _ready() -> void:
	resized.connect(_arrange)
	_arrange()


func _add_item(content: String, suit: int, chosen: Signal) -> void:
	var item := Ui.button(content, Palette.IVORY, Palette.IVORY_SHADE, Palette.SUITS[suit], Palette.display_font(), 30, 60)
	item.pressed.connect(func() -> void:
		Feedback.tap()
		Feedback.play("clack")
		chosen.emit()
	)
	_menu.add_child(item)


func _arrange() -> void:
	var screen := get_viewport_rect().size
	var insets := Ui.insets(self)
	_tile = minf((minf(screen.x, 420) - 40 - PADDING * 2 - GAP * 3) / 4, screen.y * 0.095)
	var shelf := _tile * TilePainter.RATIO + TableLayout.RACK_LIP + 10
	var rack_size := Vector2(_tile * 4 + GAP * 3 + PADDING * 2, shelf * 2)
	_rack = Rect2(Vector2((screen.x - rack_size.x) / 2, insets.x + screen.y * 0.05), rack_size)
	_picture.queue_redraw()

	var width := screen.x - 40
	_tagline.position = Vector2(20, _rack.end.y + 14)
	_tagline.size = Vector2(width, 50)
	_stats.size = Vector2(width, 24)
	_stats.position = Vector2(20, screen.y - insets.y - 20 - 24)

	_menu.size = Vector2(minf(width, MENU_WIDTH), _menu.get_combined_minimum_size().y)
	var top := _tagline.position.y + 50
	_menu.position = Vector2((screen.x - _menu.size.x) / 2, top + maxf(0, (_stats.position.y - top - _menu.size.y) / 2))


func _draw_table(canvas: Control) -> void:
	var table_y := _rack.position.y + _rack.size.y * 0.775
	Scenery.room(canvas, canvas.size, table_y)
	Scenery.table_edge(canvas, canvas.size.x, table_y)
	Scenery.rack_back(canvas, _rack)
	var shelf := _rack.size.y / 2
	for row: int in range(2):
		for i: int in range(4):
			var y := shelf * (row + 1) - TableLayout.RACK_LIP - _tile * TilePainter.RATIO + 4
			_draw_title_tile(canvas, _rack.position + Vector2(PADDING + i * (_tile + GAP), y), TITLE[row][i])
	Scenery.rack_lips(canvas, _rack)


func _draw_title_tile(canvas: Control, origin: Vector2, entry: Array) -> void:
	TilePainter.body(canvas, origin, _tile)
	var center := TilePainter.top_face(origin, _tile).get_center()
	if entry[0] == "":
		TilePainter.glyph(canvas, "okey", center, _tile * 0.7, Palette.INK)
	else:
		TilePainter.text(canvas, entry[0], center, _tile * 1.02, Palette.SUITS[entry[1]])
