class_name Ui
## Small factories for the labels, buttons and choices that every screen shares.


static func label(content: String, size: int, color: Color, font: Font = null) -> Label:
	var made := Label.new()
	made.text = content
	made.add_theme_font_size_override("font_size", size)
	made.add_theme_color_override("font_color", color)
	if font:
		made.add_theme_font_override("font", font)
	return made


## A label that takes the width it is given and breaks into lines.
static func paragraph(content: String, size: int, color: Color, font: Font = null) -> Label:
	var made := label(content, size, color, font)
	made.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	made.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return made


## A solid button with a thick bottom edge, like a tile lying on the table.
static func button(content: String, fill: Color, edge: Color, ink: Color, font: Font, font_size: int, height: float) -> Button:
	var made := Button.new()
	made.text = content
	made.custom_minimum_size = Vector2(0, height)
	made.focus_mode = Control.FOCUS_NONE
	made.add_theme_font_override("font", font)
	made.add_theme_font_size_override("font_size", font_size)
	for state: String in ["font_color", "font_hover_color", "font_pressed_color", "font_hover_pressed_color", "font_focus_color"]:
		made.add_theme_color_override(state, ink)
	for state: String in ["normal", "hover"]:
		made.add_theme_stylebox_override(state, _raised(fill, edge))
	for state: String in ["pressed", "hover_pressed"]:
		made.add_theme_stylebox_override(state, _raised(fill.darkened(0.12), edge))
	return made


static func action_button(content: String) -> Button:
	var made := button(content, Palette.RED, Palette.RED_DARK, Palette.IVORY, Palette.bold_font(), 19, 54)
	made.pressed.connect(Feedback.tap)
	return made


## The less important choice: an outline on an ivory sheet.
static func quiet_button(content: String) -> Button:
	var made := button(content, Palette.IVORY, Palette.INK_SOFT, Palette.INK, Palette.bold_font(), 19, 54)
	var outline := _raised(Palette.IVORY, Palette.INK_SOFT)
	outline.set_border_width_all(2)
	made.add_theme_stylebox_override("normal", outline)
	made.add_theme_stylebox_override("hover", outline)
	made.pressed.connect(Feedback.tap)
	return made


static func back_button(tint: Color) -> DrawnButton:
	var made := DrawnButton.new(func(canvas: Control) -> void: TilePainter.glyph(canvas, "back", canvas.size / 2, 24, tint))
	made.custom_minimum_size = Vector2(48, 48)
	describe(made, "Geri")
	return made


## One question with a row of answers; `options` holds [value, label, note] entries.
static func choice(question: String, options: Array, current: int, on_change: Callable) -> VBoxContainer:
	var block := VBoxContainer.new()
	block.add_theme_constant_override("separation", 10)
	block.add_child(paragraph(question, 17, Palette.IVORY, Palette.bold_font()))
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", 8)
	block.add_child(row)
	var note := paragraph("", 16, Palette.IVORY)
	block.add_child(note)

	var group := ButtonGroup.new()
	for option: Array in options:
		var answer := button(option[1], Palette.FELT_DARK, Palette.FELT_DARK, Palette.IVORY, Palette.bold_font(), 17, 52)
		answer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		answer.toggle_mode = true
		answer.button_group = group
		for state: String in ["pressed", "hover_pressed"]:
			answer.add_theme_stylebox_override(state, _raised(Palette.IVORY, Palette.IVORY_SHADE))
		for state: String in ["font_pressed_color", "font_hover_pressed_color"]:
			answer.add_theme_color_override(state, Palette.INK)
		if option[0] == current:
			answer.button_pressed = true
			note.text = option[2]
		answer.pressed.connect(func() -> void:
			note.text = option[2]
			Feedback.tap()
			on_change.call(option[0])
		)
		row.add_child(answer)
	return block


## An on/off switch in the colours of the table.
static func switch(is_on: bool, on_change: Callable) -> DrawnButton:
	var made := DrawnButton.new(_draw_switch)
	made.custom_minimum_size = Vector2(60, 48)
	made.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	made.toggle_mode = true
	made.button_pressed = is_on
	made.toggled.connect(on_change)
	return made


static func _draw_switch(canvas: DrawnButton) -> void:
	var track := Rect2(0, canvas.size.y / 2 - 16, 60, 32)
	canvas.draw_style_box(TilePainter.box(Palette.RED if canvas.button_pressed else Palette.FELT_DARK, 16), track)
	var knob := Vector2(44 if canvas.button_pressed else 16, canvas.size.y / 2)
	canvas.draw_circle(knob, 12, Palette.IVORY, true, -1.0, true)


## Space taken by the notch (x) and the home bar (y), in the units the interface is laid out in.
static func insets(control: Control) -> Vector2:
	if not OS.has_feature("mobile"):
		return Vector2.ZERO
	var window_height := float(DisplayServer.window_get_size().y)
	var safe := Rect2(DisplayServer.get_display_safe_area())
	if window_height <= 0 or not safe.has_area():
		return Vector2.ZERO
	var units := control.get_viewport_rect().size.y / window_height
	return Vector2(maxf(0, safe.position.y), maxf(0, window_height - safe.end.y)) * units


## What a screen reader says. Set by name because the property only exists since Godot 4.5.
static func describe(control: Control, content: String) -> void:
	control.set("accessibility_name", content)


static func _raised(fill: Color, edge: Color) -> StyleBoxFlat:
	var style := TilePainter.box(fill, 10)
	style.border_width_bottom = 5
	style.border_color = edge
	style.content_margin_left = 16
	style.content_margin_right = 16
	return style
