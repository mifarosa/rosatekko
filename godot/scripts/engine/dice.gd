class_name Dice
extends RefCounted
## Random numbers for the bots, kept apart from the shuffle so they never disturb it.

var _state: int


func _init(seed_value: int) -> void:
	_state = seed_value & Rng.MASK


## Uniform in [0, 1).
func roll() -> float:
	_state = Rng.advance(_state)
	return Rng.bits(_state) / 4294967296.0
