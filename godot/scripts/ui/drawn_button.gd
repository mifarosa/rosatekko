class_name DrawnButton
extends TextureButton
## A button whose picture is made by a function. A texture button without textures draws nothing itself.

var _painter: Callable


func _init(painter: Callable) -> void:
	_painter = painter
	ignore_texture_size = true
	focus_mode = Control.FOCUS_NONE


func _draw() -> void:
	_painter.call(self)
