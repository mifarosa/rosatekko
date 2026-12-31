class_name Rng
## Mulberry32 on 32-bit values. The state travels with the game, so a seed always replays the same way.

const MASK := 0xFFFFFFFF


static func advance(state: int) -> int:
	return (state + 0x6D2B79F5) & MASK


## The 32 random bits that belong to an advanced state.
static func bits(state: int) -> int:
	var mixed := _multiply(state ^ (state >> 15), state | 1)
	mixed = ((mixed + _multiply(mixed ^ (mixed >> 7), mixed | 61)) & MASK) ^ mixed
	return mixed ^ (mixed >> 14)


## Uniform integer in [0, bound) for an advanced state.
static func pick(state: int, bound: int) -> int:
	return (bits(state) * bound) >> 32


## Fisher-Yates in place. Returns the state to carry on from.
static func shuffle(items: Array, state: int) -> int:
	for i: int in range(items.size() - 1, 0, -1):
		state = advance(state)
		var j := pick(state, i + 1)
		var held: int = items[i]
		items[i] = items[j]
		items[j] = held
	return state


## Low 32 bits of a product, split so that it never leaves the 64-bit range.
static func _multiply(a: int, b: int) -> int:
	var low := (a & 0xFFFF) * b
	var high := (((a >> 16) * b) & 0xFFFF) << 16
	return (low + high) & MASK
