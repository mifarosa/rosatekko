class_name TileView
extends TextureButton
## One face-up tile that can be tapped and moved around the table.

const GLIDE_TIME := 0.3
const FLY_TIME := 0.32

var tile := Tiles.NO_TILE
var chosen_suit: int = Tiles.Suit.NONE:
	set(new_suit):
		chosen_suit = new_suit
		queue_redraw()
var dimmed := false:
	set(is_dimmed):
		dimmed = is_dimmed
		queue_redraw()
var selected := false:
	set(is_selected):
		selected = is_selected
		queue_redraw()

var _movement: Tween


func _init(shown_tile: int, width: float) -> void:
	tile = shown_tile
	ignore_texture_size = true
	focus_mode = Control.FOCUS_NONE
	set_width(width)
	Ui.describe(self, Texts.tile_name(tile))


func set_width(width: float) -> void:
	size = TilePainter.tile_size(width)
	pivot_offset = size / 2
	queue_redraw()


func _draw() -> void:
	TilePainter.face(self, Vector2.ZERO, tile, size.x, chosen_suit)
	if dimmed:
		draw_style_box(TilePainter.box(Color(Palette.WOOD_DARK, 0.5), size.x * 0.13), Rect2(Vector2.ZERO, size))
	if selected:
		var ring := TilePainter.box(Palette.IVORY, size.x * 0.13 + 5)
		ring.draw_center = false
		ring.border_color = Palette.IVORY
		ring.set_border_width_all(4)
		draw_style_box(ring, Rect2(Vector2.ZERO, size).grow(5))


## Slides to a new place on the rack.
func glide_to(target: Vector2, delay := 0.0) -> void:
	_restart_movement()
	_movement.tween_property(self, "position", target, GLIDE_TIME).set_delay(delay).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)


## Flies in from another spot, growing and turning into place.
func fly_from(from_center: Vector2, from_scale: float, tilt: float) -> void:
	var target := position
	position = from_center - size / 2
	scale = Vector2.ONE * from_scale
	rotation_degrees = 0
	_restart_movement()
	_movement.set_parallel().set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)
	_movement.tween_property(self, "position", target, FLY_TIME)
	_movement.tween_property(self, "scale", Vector2.ONE, FLY_TIME)
	_movement.tween_property(self, "rotation_degrees", tilt, FLY_TIME)


## Stops any movement and stands still at this place.
func place(target: Vector2, tilt := 0.0) -> void:
	if _movement:
		_movement.kill()
	position = target
	scale = Vector2.ONE
	rotation_degrees = tilt


func _restart_movement() -> void:
	if _movement:
		_movement.kill()
	_movement = create_tween()
