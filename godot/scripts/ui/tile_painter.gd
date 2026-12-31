class_name TilePainter
## Draws tiles on any control: an ivory block with a visible bottom edge.

const RATIO := 1.36
## Special tiles spell out their name once there is room to read it.
const NAME_MIN_WIDTH := 84.0


static func tile_size(width: float) -> Vector2:
	return Vector2(width, width * RATIO)


static func body(canvas: CanvasItem, origin: Vector2, width: float) -> void:
	var size := tile_size(width)
	var edge := box(Palette.IVORY_SHADE, width * 0.13)
	edge.set_border_width_all(1)
	edge.border_color = Color(Palette.INK, 0.35)
	canvas.draw_style_box(edge, Rect2(origin, size))
	canvas.draw_style_box(box(Palette.IVORY, width * 0.13), top_face(origin, width))


## The flat ivory part of the tile, without its edge.
static func top_face(origin: Vector2, width: float) -> Rect2:
	return Rect2(origin + Vector2.ONE, tile_size(width) - Vector2(2, 2 + maxf(3, width * 0.055)))


## Top: the number, or what the tile does. Bottom: its colour, repeated as a symbol.
## `chosen_suit` is the colour picked for an okey or a round of teas once it is on the table.
static func face(canvas: CanvasItem, origin: Vector2, tile: int, width: float, chosen_suit: int = Tiles.Suit.NONE) -> void:
	body(canvas, origin, width)
	var kind := Tiles.kind(tile)
	var suit := chosen_suit if Tiles.is_suitless(tile) else Tiles.suit(tile)
	var tint: Color = Palette.INK if suit == Tiles.Suit.NONE else Palette.SUITS[suit]
	var named := kind != Tiles.Kind.NUMBER and width >= NAME_MIN_WIDTH

	var upper := width * (0.64 if named else 0.72)
	var name_height := width * 0.2 if named else 0.0
	var lower := width * 0.36
	var area := top_face(origin, width)
	var middle := area.get_center().x
	var y := area.position.y + (area.size.y - upper - name_height - lower) / 2

	var upper_center := Vector2(middle, y + upper / 2)
	if kind == Tiles.Kind.NUMBER:
		text(canvas, str(Tiles.value(tile)), upper_center, width * 0.8, tint)
	elif kind == Tiles.Kind.KIBITZ:
		glyph(canvas, "kibitz", upper_center - Vector2(width * 0.17, 0), width * 0.44, tint)
		text(canvas, "+2", upper_center + Vector2(width * 0.22, 0), width * 0.4, tint)
	else:
		glyph(canvas, Texts.KIND_GLYPHS[kind], upper_center, width * 0.56, tint)
	if named:
		text(canvas, Texts.KINDS[kind], Vector2(middle, y + upper + name_height / 2), width * 0.17, Palette.INK)

	var lower_center := Vector2(middle, y + upper + name_height + lower / 2)
	if suit != Tiles.Suit.NONE:
		glyph(canvas, Texts.SUIT_GLYPHS[suit], lower_center, width * 0.32, tint)
	else:
		for i: int in Tiles.SUITS:
			var offset := (i - 1.5) * (width * 0.13 + 2)
			canvas.draw_circle(lower_center + Vector2(offset, 0), width * 0.065, Palette.SUITS[i], true, -1.0, true)


## Face-down tile: only an embossed star.
static func back(canvas: CanvasItem, origin: Vector2, width: float) -> void:
	body(canvas, origin, width)
	glyph(canvas, "star", top_face(origin, width).get_center(), width * 0.6, Palette.IVORY_SHADE)


static func glyph(canvas: CanvasItem, glyph_name: String, center: Vector2, size: float, color: Color, cut: Color = Palette.IVORY) -> void:
	var area := Rect2(center - Vector2(size, size) / 2, Vector2(size, size))
	canvas.draw_texture_rect(Art.glyph(glyph_name, color, cut), area, false)


## One line of text around a point, in the display font unless another is given.
static func text(canvas: CanvasItem, content: String, center: Vector2, size: float, color: Color, font: Font = null) -> void:
	var used := font if font else Palette.display_font()
	var pixels := roundi(size)
	var width := used.get_string_size(content, HORIZONTAL_ALIGNMENT_LEFT, -1, pixels).x
	var baseline := center.y + (used.get_ascent(pixels) - used.get_descent(pixels)) / 2
	canvas.draw_string(used, Vector2(center.x - width / 2, baseline), content, HORIZONTAL_ALIGNMENT_LEFT, -1, pixels, color)


static func box(color: Color, radius: float) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = color
	style.set_corner_radius_all(roundi(radius))
	return style
