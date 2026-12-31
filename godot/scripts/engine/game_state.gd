class_name GameState
extends RefCounted
## Everything about one round. Rules never edits a state it was given; it returns a changed copy.

## PLAY   the active seat must play or draw
## DRAWN  the active seat just drew and may play that tile or pass
## BONUS  the tile made a pair with the other corner, so the seat may play again or pass
## OVER   the round has ended
enum Phase { PLAY, DRAWN, BONUS, OVER }

const NOBODY := -1

## One array of tile ids per seat. Seat 0 is the player.
var hands: Array[Array] = []
var scores: Array[int] = []
var stock: Array[int] = []
## The two throwing corners, bottom to top. The last tile is the one to match.
var piles: Array[Array] = [[], []]
## Suit to match on each corner; differs from the top tile only after a suitless one.
var suits: Array[int] = [0, 0]
## Seat that cannot use the corner on its turn.
var closed_for: Array[int] = [NOBODY, NOBODY]
var turn := 0
var phase: int = Phase.PLAY
var drawn_tile := Tiles.NO_TILE
## Seat that is down to one tile and has not knocked on the table yet.
var knock_owed_by := NOBODY
## Passes in a row, used to end a round that nobody can move in.
var idle_passes := 0
var round_number := 1
var winner := NOBODY
var rng := 0


func seat_count() -> int:
	return hands.size()


func next_seat(seat: int) -> int:
	return (seat + 1) % hands.size()


func top(corner: int) -> int:
	return piles[corner].back()


func clone() -> GameState:
	var copy := GameState.new()
	copy.hands = hands.duplicate(true)
	copy.scores = scores.duplicate()
	copy.stock = stock.duplicate()
	copy.piles = piles.duplicate(true)
	copy.suits = suits.duplicate()
	copy.closed_for = closed_for.duplicate()
	copy.turn = turn
	copy.phase = phase
	copy.drawn_tile = drawn_tile
	copy.knock_owed_by = knock_owed_by
	copy.idle_passes = idle_passes
	copy.round_number = round_number
	copy.winner = winner
	copy.rng = rng
	return copy


func to_save() -> Dictionary:
	return {
		"hands": hands.duplicate(true),
		"scores": scores.duplicate(),
		"stock": stock.duplicate(),
		"piles": piles.duplicate(true),
		"suits": suits.duplicate(),
		"closed_for": closed_for.duplicate(),
		"turn": turn,
		"phase": phase,
		"drawn_tile": drawn_tile,
		"knock_owed_by": knock_owed_by,
		"idle_passes": idle_passes,
		"round_number": round_number,
		"winner": winner,
		"rng": rng,
	}


## Rebuilds a saved round, or returns null when the save is incomplete or damaged.
static func from_save(data: Dictionary) -> GameState:
	var state := GameState.new()
	if not data.has_all(state.to_save().keys()):
		return null
	state.hands.assign(data["hands"])
	state.scores.assign(data["scores"])
	state.stock.assign(data["stock"])
	state.piles.assign(data["piles"])
	state.suits.assign(data["suits"])
	state.closed_for.assign(data["closed_for"])
	state.turn = data["turn"]
	state.phase = data["phase"]
	state.drawn_tile = data["drawn_tile"]
	state.knock_owed_by = data["knock_owed_by"]
	state.idle_passes = data["idle_passes"]
	state.round_number = data["round_number"]
	state.winner = data["winner"]
	state.rng = data["rng"]
	return state if state.has_every_tile_once() else null


func has_every_tile_once() -> bool:
	var seen := {}
	var total := stock.size()
	for tile: int in stock:
		seen[tile] = true
	for group: Array in hands + piles:
		total += group.size()
		for tile: int in group:
			seen[tile] = true
	return total == Tiles.COUNT and seen.size() == Tiles.COUNT
