class_name Tiles
## The 144-tile set. A tile is only its id (0-143); what it shows is worked out here.

enum Suit { NONE = -1, CAY, SIMIT, NAZAR, KAHVE }

## NUMBER   plain tile, matched by suit or value
## SPOON    closes the corner it lands on for the next player's turn
## KIBITZ   next player takes two tiles, then still plays
## HANDOFF  everyone hands one random tile to the next player
## OKEY     goes on any corner, even a closed one, and sets its suit
## TEAS     goes on any open corner, sets its suit, everyone else takes a tile
enum Kind { NUMBER, SPOON, KIBITZ, HANDOFF, OKEY, TEAS }

const NO_TILE := -1
const COUNT := 144
const SUITS: Array[int] = [Suit.CAY, Suit.SIMIT, Suit.NAZAR, Suit.KAHVE]

# Ids run suit by suit: two of each number 1-13, then three spoons, three kibitzers, two handoffs.
const PER_SUIT := 34
const FIRST_SPOON := 26
const FIRST_KIBITZ := 29
const FIRST_HANDOFF := 32
# The suitless tiles come last, four of each.
const FIRST_OKEY := 136
const FIRST_TEAS := 140

const SPECIAL_POINTS := 10
const SUITLESS_POINTS := 20


static func kind(tile: int) -> int:
	if tile >= FIRST_TEAS:
		return Kind.TEAS
	if tile >= FIRST_OKEY:
		return Kind.OKEY
	var place := tile % PER_SUIT
	if place >= FIRST_HANDOFF:
		return Kind.HANDOFF
	if place >= FIRST_KIBITZ:
		return Kind.KIBITZ
	if place >= FIRST_SPOON:
		return Kind.SPOON
	return Kind.NUMBER


static func suit(tile: int) -> int:
	if tile >= FIRST_OKEY:
		return Suit.NONE
	@warning_ignore("integer_division")
	return tile / PER_SUIT


## 1-13 for number tiles, otherwise 0.
static func value(tile: int) -> int:
	if kind(tile) != Kind.NUMBER:
		return 0
	@warning_ignore("integer_division")
	return (tile % PER_SUIT) / 2 + 1


static func is_suitless(tile: int) -> bool:
	return tile >= FIRST_OKEY


## Penalty for still holding the tile when the round ends.
static func points(tile: int) -> int:
	if is_suitless(tile):
		return SUITLESS_POINTS
	if kind(tile) == Kind.NUMBER:
		return value(tile)
	return SPECIAL_POINTS


static func hand_points(hand: Array) -> int:
	var sum := 0
	for tile: int in hand:
		sum += points(tile)
	return sum


## Id of a number tile. There are two copies of each, 0 and 1.
static func number(tile_suit: int, tile_value: int, copy := 0) -> int:
	return tile_suit * PER_SUIT + (tile_value - 1) * 2 + copy


## Id of a special tile. The suit is ignored for the two suitless kinds.
static func special(tile_kind: int, tile_suit := 0, copy := 0) -> int:
	if tile_kind == Kind.OKEY:
		return FIRST_OKEY + copy
	if tile_kind == Kind.TEAS:
		return FIRST_TEAS + copy
	if tile_kind == Kind.SPOON:
		return tile_suit * PER_SUIT + FIRST_SPOON + copy
	if tile_kind == Kind.KIBITZ:
		return tile_suit * PER_SUIT + FIRST_KIBITZ + copy
	return tile_suit * PER_SUIT + FIRST_HANDOFF + copy
