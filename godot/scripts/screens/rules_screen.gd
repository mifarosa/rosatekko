class_name RulesScreen
extends Page
## How to play, with the real tiles as examples.

const TILE_WIDTH := 62.0


func _init() -> void:
	super("Nasıl oynanır?")
	_section("Amaç", ["Istakandaki taşları ilk bitiren eli kazanır."])
	_section("Taşı oku", ["Üstte sayı ya da taşın ne yaptığı yazar. Alttaki simge rengini gösterir.", _suit_row()])
	_section("İki köşe var", ["Sıran gelince sol ya da sağ köşeye bir taş at. Taşın, köşedekiyle aynı renkte ya da aynı sayıda olmalı. Uygun taşın yoksa ortadan bir taş çek; uyuyorsa hemen atabilirsin."])
	_section("Çift yap", [_row([
		_tile(Tiles.number(Tiles.Suit.CAY, 7)),
		_tile(Tiles.number(Tiles.Suit.NAZAR, 7)),
		_text("Attığın taşla iki köşede aynı sayı olursa bir taş daha atabilirsin."),
	])])
	_section("Masaya vur", ["Tek taşın kalınca, sıradaki komşu oynamadan “Masaya vur”a bas. Unutursan iki taş alırsın."])
	_section("Özel taşlar", [
		_special(Tiles.Kind.OKEY),
		_special(Tiles.Kind.SPOON, Tiles.Suit.NAZAR),
		_special(Tiles.Kind.KIBITZ, Tiles.Suit.CAY),
		_special(Tiles.Kind.HANDOFF, Tiles.Suit.KAHVE),
		_special(Tiles.Kind.TEAS),
	])
	_section("Uzun oyunda ceza", ["El bitince elde kalan sayılar kendi değeri kadar, renkli özel taşlar 10, Okey ve Çaylar Benden 20 ceza yazar."])


## Each part is a sentence or a ready-made control.
func _section(title: String, parts: Array) -> void:
	var block := VBoxContainer.new()
	block.add_theme_constant_override("separation", 12)
	block.add_child(Ui.label(title, 30, Palette.IVORY, Palette.display_font()))
	for part: Variant in parts:
		block.add_child(_text(part) if part is String else part)
	content.add_child(block)


func _text(words: String) -> Label:
	return Ui.paragraph(words, 17, Palette.IVORY)


func _tile(tile: int) -> Drawing:
	var picture := Drawing.new(func(canvas: Control) -> void: TilePainter.face(canvas, Vector2.ZERO, tile, TILE_WIDTH))
	picture.custom_minimum_size = TilePainter.tile_size(TILE_WIDTH)
	picture.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	picture.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	Ui.describe(picture, Texts.tile_name(tile))
	return picture


func _row(parts: Array) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 14)
	for part: Control in parts:
		row.add_child(part)
	return row


func _suit_row() -> HBoxContainer:
	var row := HBoxContainer.new()
	for suit: int in Tiles.SUITS:
		var column := VBoxContainer.new()
		column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		column.add_child(_tile(Tiles.number(suit, 1 + suit * 4)))
		var colour := Ui.label(Texts.SUITS[suit], 18, Palette.IVORY, Palette.bold_font())
		var symbol := Ui.paragraph(Texts.SYMBOLS[suit], 14, Palette.IVORY)
		for label: Label in [colour, symbol]:
			label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			column.add_child(label)
		row.add_child(column)
	return row


func _special(kind: int, suit := 0) -> HBoxContainer:
	var words := VBoxContainer.new()
	words.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	words.add_child(Ui.label(Texts.KINDS[kind], 18, Palette.IVORY, Palette.bold_font()))
	words.add_child(_text(Texts.KIND_RULES[kind]))
	return _row([_tile(Tiles.special(kind, suit)), words])
