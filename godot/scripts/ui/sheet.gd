class_name Sheet
extends Control
## Ivory panel that slides up over the table. Tapping outside cancels when that is allowed.

signal cancelled

const MAX_WIDTH := 560.0

## Put the contents of the sheet in here.
var content := VBoxContainer.new()

var _shade := ColorRect.new()
var _slider := Control.new()
var _panel := PanelContainer.new()
var _delay: float


func _init(can_cancel: bool, delay := 0.0) -> void:
	_delay = delay
	# Above a picked tile, which stands in front of the rack.
	z_index = 2
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	content.add_theme_constant_override("separation", 16)

	_shade.color = Color(Palette.INK, 0.6)
	_shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	if can_cancel:
		_shade.gui_input.connect(_on_shade_input)
	add_child(_shade)

	_slider.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_slider.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	add_child(_slider)
	_slider.add_child(_panel)
	_panel.add_child(content)


func _ready() -> void:
	var background := StyleBoxFlat.new()
	background.bg_color = Palette.IVORY
	background.corner_radius_top_left = 20
	background.corner_radius_top_right = 20
	background.border_width_top = 8
	background.border_color = Palette.WOOD
	background.set_content_margin_all(22)
	background.content_margin_bottom = Ui.insets(self).y + 20
	_panel.add_theme_stylebox_override("panel", background)

	# Pinned to the bottom edge; the panel grows upwards with its contents.
	var half_width := minf(get_viewport_rect().size.x, MAX_WIDTH) / 2
	_panel.anchor_left = 0.5
	_panel.anchor_right = 0.5
	_panel.anchor_top = 1.0
	_panel.anchor_bottom = 1.0
	_panel.offset_left = -half_width
	_panel.offset_right = half_width
	_panel.offset_top = 0
	_panel.offset_bottom = 0
	_panel.grow_vertical = Control.GROW_DIRECTION_BEGIN

	_shade.modulate.a = 0
	_slider.position.y = get_viewport_rect().size.y
	var entrance := create_tween().set_parallel()
	entrance.tween_property(_shade, "modulate:a", 1.0, 0.18).set_delay(_delay)
	entrance.tween_property(_slider, "position:y", 0.0, 0.26).set_delay(_delay).set_trans(Tween.TRANS_CUBIC).set_ease(Tween.EASE_OUT)


func _on_shade_input(event: InputEvent) -> void:
	var click := event as InputEventMouseButton
	if click and click.pressed and click.button_index == MOUSE_BUTTON_LEFT:
		cancelled.emit()
