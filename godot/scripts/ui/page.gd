class_name Page
extends ColorRect
## Plain scrolling page used by everything except the table and the menu.

signal left

const MAX_WIDTH := 560.0

## Put the contents of the page in here.
var content := VBoxContainer.new()
## Stays below the scrolling part.
var footer := MarginContainer.new()

var _title: String
var _header := MarginContainer.new()
var _column := MarginContainer.new()


func _init(title: String) -> void:
	_title = title
	color = Palette.FELT
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)


func _ready() -> void:
	var stack := VBoxContainer.new()
	stack.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	stack.add_theme_constant_override("separation", 0)
	add_child(stack)

	var title_row := HBoxContainer.new()
	var back := Ui.back_button(Palette.IVORY)
	back.pressed.connect(left.emit)
	title_row.add_child(back)
	title_row.add_child(Ui.label(_title, 40, Palette.IVORY, Palette.display_font()))
	_header.add_child(title_row)
	stack.add_child(_header)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.vertical_scroll_mode = ScrollContainer.SCROLL_MODE_SHOW_NEVER
	stack.add_child(scroll)
	_column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	content.add_theme_constant_override("separation", 26)
	_column.add_child(content)
	scroll.add_child(_column)
	stack.add_child(footer)

	resized.connect(_fit)
	_fit()


func _fit() -> void:
	var insets := Ui.insets(self)
	var side := maxf(0, (get_viewport_rect().size.x - MAX_WIDTH) / 2)
	var has_footer := footer.get_child_count() > 0
	_set_margins(_header, side + 8, insets.x + 6, 4)
	_set_margins(_column, side + 22, 10, 28.0 if has_footer else insets.y + 28)
	_set_margins(footer, side + 22, 12 if has_footer else 0, insets.y + 16 if has_footer else 0.0)


func _set_margins(box: MarginContainer, side: float, top: float, bottom: float) -> void:
	box.add_theme_constant_override("margin_left", roundi(side))
	box.add_theme_constant_override("margin_right", roundi(side))
	box.add_theme_constant_override("margin_top", roundi(top))
	box.add_theme_constant_override("margin_bottom", roundi(bottom))
