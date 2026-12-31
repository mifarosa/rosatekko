class_name Scenery
## Everything on the table that is not a tile: the room, the wood, the neighbours and the corners.

const STAR: Array[Vector2] = [
	Vector2(12, 0.8), Vector2(15.3, 4.1), Vector2(19.9, 4.1), Vector2(19.9, 8.7),
	Vector2(23.2, 12), Vector2(19.9, 15.3), Vector2(19.9, 19.9), Vector2(15.3, 19.9),
	Vector2(12, 23.2), Vector2(8.7, 19.9), Vector2(4.1, 19.9), Vector2(4.1, 15.3),
	Vector2(0.8, 12), Vector2(4.1, 8.7), Vector2(4.1, 4.1), Vector2(8.7, 4.1),
]


## Blue tea-house wall, and green baize down to the player.
static func room(canvas: CanvasItem, screen: Vector2, table_y: float) -> void:
	canvas.draw_rect(Rect2(0, 0, screen.x, table_y), Palette.WALL)
	canvas.draw_rect(Rect2(0, table_y - 34, screen.x, 34), Palette.WAINSCOT)
	canvas.draw_rect(Rect2(0, table_y, screen.x, screen.y - table_y), Palette.FELT)


## The double star woven into the middle of the baize.
static func woven_star(canvas: CanvasItem, center: Vector2, radius: float) -> void:
	_star_outline(canvas, center, radius, 0.5)
	_star_outline(canvas, center, radius * 0.88, 0.2)


static func _star_outline(canvas: CanvasItem, center: Vector2, radius: float, thickness: float) -> void:
	var points := PackedVector2Array()
	# Two points past the start close the last corner cleanly.
	for i: int in range(STAR.size() + 2):
		points.append(center + (STAR[i % STAR.size()] - Vector2(12, 12)) * radius / 12)
	canvas.draw_polyline(points, Palette.FELT_DARK, thickness * radius / 12, true)


## Drawn over the neighbours, so they sit behind the table.
static func table_edge(canvas: CanvasItem, width: float, table_y: float) -> void:
	var y := table_y - 5
	canvas.draw_rect(Rect2(0, y, width, 15), Palette.WOOD)
	canvas.draw_rect(Rect2(0, y, width, 4), Palette.WOOD_LIGHT)
	_grain(canvas, Vector2(0, y + 9), width, -4)
	canvas.draw_rect(Rect2(0, y + 15, width, 3), Palette.FELT_DARK)


## Walnut rack with two shelves. Tiles stand between this and `rack_lips`.
static func rack_back(canvas: CanvasItem, area: Rect2) -> void:
	var half := area.size.y / 2
	canvas.draw_style_box(TilePainter.box(Palette.WOOD_DARK, 10), area)
	for shelf: int in range(2):
		var top := area.position + Vector2(6, 5.0 if shelf == 0 else half + 3)
		canvas.draw_style_box(TilePainter.box(Palette.WOOD, 4), Rect2(top, Vector2(area.size.x - 12, half - 8)))
		for at: float in [0.22, 0.48, 0.7]:
			_grain(canvas, area.position + Vector2(10, half * (shelf + at)), area.size.x - 20, -8 + at * 14)


## The front edge of each shelf, drawn over the feet of the tiles.
static func rack_lips(canvas: CanvasItem, area: Rect2) -> void:
	var lip := TilePainter.box(Palette.WOOD_LIGHT, 4)
	lip.border_width_bottom = 3
	lip.border_color = Palette.WOOD_DARK
	var height := TableLayout.RACK_LIP
	canvas.draw_style_box(lip, Rect2(area.position.x, area.get_center().y - height + 2, area.size.x, height))
	canvas.draw_style_box(lip, Rect2(area.position.x, area.end.y - height, area.size.x, height))


## One slow wave across the wood.
static func _grain(canvas: CanvasItem, start: Vector2, width: float, bend: float) -> void:
	var points := PackedVector2Array()
	for i: int in range(33):
		var along := i / 32.0
		points.append(start + Vector2(width * along, sin(along * TAU) * bend / 2))
	canvas.draw_polyline(points, Color(Palette.WOOD_DARK, 0.35), 1.5, true)


## The neighbours from the chest up. Whoever is playing gets a pale disc behind them.
static func rival_faces(canvas: CanvasItem, state: GameState, area: Rect2) -> void:
	var height := TableLayout.FACE_HEIGHT
	var slot := area.size.x / (state.seat_count() - 1)
	for i: int in range(state.seat_count() - 1):
		var middle := area.position.x + slot * (i + 0.5)
		if is_active(state, i + 1):
			canvas.draw_circle(Vector2(middle, area.position.y + height / 2), height / 2, Palette.IVORY, true, -1.0, true)
		var size := Vector2(height * 94 / 90, height)
		canvas.draw_texture_rect(Art.face(Texts.FACES[i]), Rect2(Vector2(middle - size.x / 2, area.position.y), size), false)


## Each neighbour's little rack, tile count and name, on the near side of the table edge.
static func rival_racks(canvas: CanvasItem, state: GameState, area: Rect2, show_score: bool) -> void:
	var slot := area.size.x / (state.seat_count() - 1)
	var width := minf(112, slot - 14)
	var y := area.position.y + TableLayout.FACE_HEIGHT - 8
	for i: int in range(state.seat_count() - 1):
		var middle := area.position.x + slot * (i + 0.5)
		var count: int = state.hands[i + 1].size()
		_little_rack(canvas, Rect2(middle - width / 2, y, width, 30), count, state.knock_owed_by != i + 1)
		TilePainter.text(canvas, Texts.seat_name(i + 1), Vector2(middle, y + 43), 15, Palette.IVORY, Palette.bold_font())
		if show_score:
			TilePainter.text(canvas, "Ceza %d" % state.scores[i + 1], Vector2(middle, y + 60), 14, Palette.IVORY, Palette.body_font())


static func _little_rack(canvas: CanvasItem, area: Rect2, count: int, has_knocked: bool) -> void:
	var last_tile := count == 1 and has_knocked
	var badge_width := 46.0 if last_tile else 34.0
	var rack := TilePainter.box(Palette.WOOD_DARK, 5)
	rack.border_width_bottom = 6
	rack.border_color = Palette.WOOD_LIGHT
	canvas.draw_style_box(rack, area)
	var shown := mini(count, floori((area.size.x - badge_width - 10) / 9))
	for k: int in range(shown):
		canvas.draw_rect(Rect2(area.position + Vector2(5 + k * 9, 6), Vector2(7, 18)), Palette.IVORY)

	var badge := TilePainter.box(Palette.RED if last_tile else Palette.IVORY, 5)
	badge.set_border_width_all(2)
	badge.border_color = Palette.IVORY if last_tile else Palette.WOOD_DARK
	var spot := Rect2(area.end.x - badge_width, area.position.y, badge_width, 30)
	canvas.draw_style_box(badge, spot)
	if last_tile:
		TilePainter.glyph(canvas, "knock", spot.get_center() - Vector2(8, 0), 15, Palette.IVORY, Palette.RED)
		TilePainter.text(canvas, str(count), spot.get_center() + Vector2(9, 0), 22, Palette.IVORY)
	else:
		TilePainter.text(canvas, str(count), spot.get_center(), 22, Palette.INK)


static func is_active(state: GameState, seat: int) -> bool:
	return state.turn == seat and state.phase != GameState.Phase.OVER


## A throwing corner: its name, or a red "closed" sign, above a dashed tray.
static func corner(canvas: CanvasItem, size: Vector2, title: String, closed: bool) -> void:
	var center := Vector2(size.x / 2, (TableLayout.CORNER_LABEL - 4) / 2)
	if closed:
		canvas.draw_style_box(TilePainter.box(Palette.RED, 5), Rect2(center - Vector2(36, 12), Vector2(72, 24)))
	TilePainter.text(canvas, title, center, 21, Palette.IVORY)
	var tray := corner_tray(size)
	canvas.draw_style_box(TilePainter.box(Palette.FELT_DARK, 14), tray)
	_dashed_outline(canvas, tray.grow(-1), 13, Palette.FELT_LINE)


static func corner_tray(size: Vector2) -> Rect2:
	return Rect2(0, TableLayout.CORNER_LABEL, size.x, size.y - TableLayout.CORNER_LABEL)


static func _dashed_outline(canvas: CanvasItem, area: Rect2, radius: float, color: Color) -> void:
	var outline := PackedVector2Array()
	var centers: Array[Vector2] = [
		Vector2(area.end.x - radius, area.position.y + radius),
		area.end - Vector2(radius, radius),
		Vector2(area.position.x + radius, area.end.y - radius),
		area.position + Vector2(radius, radius),
	]
	for i: int in range(4):
		for k: int in range(9):
			outline.append(centers[i] + Vector2.UP.rotated(TAU / 4 * (i + k / 8.0)) * radius)
	outline.append(outline[0])
	for i: int in range(outline.size() - 1):
		# The short pieces of the bends stay solid; only the straight sides need dashes.
		if outline[i].distance_to(outline[i + 1]) < 8:
			canvas.draw_line(outline[i], outline[i + 1], color, 2, true)
		else:
			canvas.draw_dashed_line(outline[i], outline[i + 1], color, 2, 6, true, true)


## The face-down tiles in the middle of the table, with how many are left.
static func stock(canvas: CanvasItem, width: float, count: int) -> void:
	for offset: float in [8.0, 4.0, 0.0]:
		TilePainter.back(canvas, Vector2(0, offset), width)
	var badge := Rect2(width - 26, -8, 34, 22)
	canvas.draw_style_box(TilePainter.box(Palette.INK, 11), badge)
	TilePainter.text(canvas, str(count), badge.get_center(), 13, Palette.IVORY, Palette.bold_font())
