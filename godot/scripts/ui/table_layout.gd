class_name TableLayout
## Positions for the whole table in screen coordinates, so tiles can fly between any two places.

const PLAYABLE_LIFT := 10.0
const FACE_HEIGHT := 66.0
const CORNER_LABEL := 28.0
const RACK_LIP := 10.0
const TILES_PER_SHELF := 6

const MAX_STAGE := 560.0
const MARGIN := 12.0
const RACK_PADDING := 14.0
const TILE_GAP := 4.0

var screen: Vector2
var bar: Rect2
## Far edge of the table; the neighbours sit behind it.
var table_y: float
var rivals: Rect2
var corners: Array[Rect2]
var corner_tile_width: float
var stock: Rect2
var controls: Rect2
var rack: Rect2
var tile_width: float
## Centre and radius of the star woven into the baize.
var star_center: Vector2
var star_radius: float


## `insets` is the space the notch (x) and the home bar (y) take at the top and bottom.
func _init(size: Vector2, insets: Vector2) -> void:
	screen = size
	var stage := minf(size.x, MAX_STAGE)
	var x := (size.x - stage) / 2 + MARGIN
	var inner := stage - MARGIN * 2

	var per_tile := (inner - RACK_PADDING * 2 + TILE_GAP) / TILES_PER_SHELF - TILE_GAP
	tile_width = clampf(minf(per_tile, size.y * 0.078), 42, 76)
	var shelf := tile_width * TilePainter.RATIO + PLAYABLE_LIFT + RACK_LIP + 4
	rack = Rect2(x, size.y - maxf(insets.y, 10) - shelf * 2, inner, shelf * 2)
	controls = Rect2(x, rack.position.y - 72, inner, 64)

	bar = Rect2(x, insets.x + 4, inner, 44)
	table_y = bar.end.y + FACE_HEIGHT
	rivals = Rect2(x, bar.end.y, inner, FACE_HEIGHT + 60)

	var top := rivals.end.y + 6
	var space := controls.position.y - top
	var stock_width := clampf(inner * 0.17, 54, 72)
	var tray_width := minf((inner - stock_width - 40) / 2, 176)
	corner_tile_width = minf(tray_width - 22, (space - CORNER_LABEL - 24) / TilePainter.RATIO)
	var tray_height := corner_tile_width * TilePainter.RATIO + 22 + CORNER_LABEL
	var tray_y := top + (space - tray_height) / 2
	var middle := x + inner / 2
	var spread := stock_width / 2 + 20
	corners = [
		Rect2(middle - spread - tray_width, tray_y, tray_width, tray_height),
		Rect2(middle + spread, tray_y, tray_width, tray_height),
	]
	var stock_height := stock_width * TilePainter.RATIO
	var stock_y := tray_y + CORNER_LABEL + (tray_height - CORNER_LABEL - stock_height) / 2
	stock = Rect2(middle - stock_width / 2, stock_y, stock_width, stock_height)
	star_center = Vector2(middle, top + space / 2)
	star_radius = minf(space / 2, stage * 0.47)


func corner_tile_center(corner: int) -> Vector2:
	return corners[corner].get_center() + Vector2(0, CORNER_LABEL / 2)


func seat_center(seat: int, seat_count: int) -> Vector2:
	if seat == 0:
		return rack.get_center()
	var slot := rivals.size.x / (seat_count - 1)
	return Vector2(rivals.position.x + slot * (seat - 0.5), table_y + 8)


## Top-left corner of each tile on the rack. The upper shelf empties first.
func rack_slots(count: int) -> Array[Vector2]:
	var slots: Array[Vector2] = []
	var upper := ceili(count / 2.0) if count > TILES_PER_SHELF else 0
	for i: int in range(count):
		var on_upper := i < upper
		var in_row := upper if on_upper else count - upper
		var place := i if on_upper else i - upper
		var step := 0.0
		if in_row > 1:
			step = minf(tile_width + TILE_GAP, (rack.size.x - RACK_PADDING * 2 - tile_width) / (in_row - 1))
		var start := rack.position.x + (rack.size.x - tile_width - step * (in_row - 1)) / 2
		var shelf_bottom := rack.position.y + rack.size.y / 2 if on_upper else rack.end.y
		slots.append(Vector2(start + step * place, shelf_bottom - RACK_LIP - tile_width * TilePainter.RATIO + 4))
	return slots
