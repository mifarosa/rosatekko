class_name Drawing
extends Control
## A picture made by a function that receives the control to draw on. Touches pass through it.

var _painter: Callable


func _init(painter: Callable) -> void:
	_painter = painter
	mouse_filter = Control.MOUSE_FILTER_IGNORE


func _draw() -> void:
	_painter.call(self)
