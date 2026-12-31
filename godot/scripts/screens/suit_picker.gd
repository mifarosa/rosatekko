class_name SuitPicker
extends Sheet
## Asks which colour an okey or a round of teas should become.

signal picked(suit: int)


func _init(tile: int, hand: Array) -> void:
	super(true)
	content.add_child(Ui.label("Yeni rengi seç", 32, Palette.INK, Palette.display_font()))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 10)
	content.add_child(row)
	for suit: int in Tiles.SUITS:
		var held := hand.filter(func(other: int) -> bool: return other != tile and Tiles.suit(other) == suit).size()
		var button := DrawnButton.new(func(canvas: Control) -> void: _draw_suit(canvas, suit, held))
		button.custom_minimum_size = Vector2(0, 124)
		button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		button.pressed.connect(picked.emit.bind(suit))
		Ui.describe(button, "%s, elinde %d taş var" % [Texts.SUITS[suit], held])
		row.add_child(button)


func _draw_suit(canvas: Control, suit: int, held: int) -> void:
	var middle := canvas.size.x / 2
	canvas.draw_style_box(TilePainter.box(Palette.SUITS[suit], 12), Rect2(Vector2.ZERO, canvas.size))
	TilePainter.glyph(canvas, Texts.SUIT_GLYPHS[suit], Vector2(middle, 38), 42, Palette.IVORY, Palette.SUITS[suit])
	TilePainter.text(canvas, Texts.SUITS[suit], Vector2(middle, 78), 16, Palette.IVORY, Palette.bold_font())
	TilePainter.text(canvas, "Elinde %d" % held, Vector2(middle, 100), 14, Palette.IVORY, Palette.bold_font())
