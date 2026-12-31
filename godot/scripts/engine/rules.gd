class_name Rules
## The rules of the table. Every action returns a new Step, or null when it is not allowed,
## so callers never see a half-applied move.

const HAND_SIZE := 7
const MIN_SEATS := 2
const MAX_SEATS := 4
const KNOCK_PENALTY := 2
const KIBITZ_DRAW := 2


static func start_round(seat_count: int, seed_value: int, scores: Array = [], round_number := 1, first_seat := 0) -> GameState:
	assert(seat_count >= MIN_SEATS and seat_count <= MAX_SEATS)
	var state := GameState.new()
	for tile: int in range(Tiles.COUNT):
		state.stock.append(tile)
	state.rng = Rng.shuffle(state.stock, seed_value & Rng.MASK)

	for seat: int in range(seat_count):
		state.hands.append(state.stock.slice(0, HAND_SIZE))
		state.stock = state.stock.slice(HAND_SIZE)
		state.scores.append(scores[seat] if seat < scores.size() else 0)

	# Corners open on plain numbers that differ in suit and value, so nothing fires before the first turn.
	var first := _take_opener(state.stock, Tiles.NO_TILE)
	var second := _take_opener(state.stock, first)
	state.piles = [[first], [second]]
	state.suits = [Tiles.suit(first), Tiles.suit(second)]
	state.turn = first_seat % seat_count
	state.round_number = round_number
	return state


static func can_play_on(state: GameState, tile: int, corner: int) -> bool:
	var kind := Tiles.kind(tile)
	if kind == Tiles.Kind.OKEY:
		return true
	if state.closed_for[corner] == state.turn:
		return false
	return fits(tile, state.suits[corner], state.top(corner))


## Whether a tile goes on an open corner showing this suit and top tile.
static func fits(tile: int, suit: int, top: int) -> bool:
	if Tiles.is_suitless(tile) or Tiles.suit(tile) == suit:
		return true
	if Tiles.kind(tile) == Tiles.Kind.NUMBER:
		return Tiles.value(tile) == Tiles.value(top)
	return Tiles.kind(tile) == Tiles.kind(top)


## Every legal play for the active seat, as (tile, corner) pairs.
static func legal_moves(state: GameState) -> Array[Vector2i]:
	var moves: Array[Vector2i] = []
	if state.phase == GameState.Phase.OVER:
		return moves
	for tile: int in state.hands[state.turn]:
		if state.phase == GameState.Phase.DRAWN and tile != state.drawn_tile:
			continue
		for corner: int in range(2):
			if can_play_on(state, tile, corner):
				moves.append(Vector2i(tile, corner))
	return moves


static func can_draw(state: GameState) -> bool:
	return state.phase == GameState.Phase.PLAY and _tiles_left(state) > 0


static func can_pass(state: GameState) -> bool:
	if state.phase == GameState.Phase.PLAY:
		return _tiles_left(state) == 0
	return state.phase != GameState.Phase.OVER


static func play(state: GameState, tile: int, corner: int, chosen_suit: int = Tiles.Suit.NONE) -> Step:
	if not legal_moves(state).has(Vector2i(tile, corner)):
		return null
	var suit := chosen_suit if Tiles.is_suitless(tile) else Tiles.suit(tile)
	if suit == Tiles.Suit.NONE:
		return null

	var step := _begin(state)
	var next := step.state
	var seat := next.turn
	next.hands[seat].erase(tile)
	next.piles[corner].append(tile)
	next.suits[corner] = suit
	next.closed_for[corner] = GameState.NOBODY
	next.drawn_tile = Tiles.NO_TILE
	next.idle_passes = 0
	next.knock_owed_by = seat if next.hands[seat].size() == 1 else GameState.NOBODY
	step.events.append({"type": Step.Event.PLAYED, "seat": seat, "tile": tile, "corner": corner})

	# An empty rack ends the round before the last tile's effect resolves.
	if next.hands[seat].is_empty():
		_finish(step, seat)
		return step

	_resolve_effect(step, tile, corner)
	if Tiles.kind(tile) == Tiles.Kind.NUMBER and Tiles.value(next.top(0)) == Tiles.value(next.top(1)):
		next.phase = GameState.Phase.BONUS
		if not legal_moves(next).is_empty():
			step.events.append({"type": Step.Event.BONUS, "seat": seat})
			return step
	_end_turn(next)
	return step


static func draw(state: GameState) -> Step:
	if not can_draw(state):
		return null
	var step := _begin(state)
	var next := step.state
	var held: int = next.hands[next.turn].size()
	_give(step, next.turn, 1, Step.Reason.TURN)
	if next.hands[next.turn].size() == held:
		# A forgotten knock just took the last tiles, so this seat has to play or pass instead.
		return step
	next.phase = GameState.Phase.DRAWN
	next.drawn_tile = next.hands[next.turn].back()
	next.idle_passes = 0
	if legal_moves(next).is_empty():
		_end_turn(next)
	return step


static func pass_turn(state: GameState) -> Step:
	if not can_pass(state):
		return null
	var step := _begin(state)
	var next := step.state
	step.events.append({"type": Step.Event.PASSED, "seat": next.turn})
	var idle := next.idle_passes + 1 if next.phase == GameState.Phase.PLAY else 0
	if idle >= next.seat_count():
		# Nobody can move and there is nothing left to draw: the lightest hand wins.
		_finish(step, _lightest_seat(next))
		return step
	next.idle_passes = idle
	_end_turn(next)
	return step


static func knock(state: GameState, seat: int) -> Step:
	if seat == GameState.NOBODY or state.knock_owed_by != seat:
		return null
	var step := Step.new(state.clone(), state)
	step.state.knock_owed_by = GameState.NOBODY
	step.events.append({"type": Step.Event.KNOCKED, "seat": seat})
	return step


## Copies the state and charges a forgotten knock: acting is what makes it too late.
static func _begin(state: GameState) -> Step:
	var step := Step.new(state.clone(), state)
	var owed := state.knock_owed_by
	if owed != GameState.NOBODY and owed != state.turn:
		_give(step, owed, KNOCK_PENALTY, Step.Reason.KNOCK)
		step.state.knock_owed_by = GameState.NOBODY
	return step


static func _resolve_effect(step: Step, tile: int, corner: int) -> void:
	var state := step.state
	var target := state.next_seat(state.turn)
	match Tiles.kind(tile):
		Tiles.Kind.SPOON:
			state.closed_for[corner] = target
			step.events.append({"type": Step.Event.CLOSED, "corner": corner, "seat": target})
		Tiles.Kind.KIBITZ:
			_give(step, target, KIBITZ_DRAW, Step.Reason.KIBITZ)
		Tiles.Kind.TEAS:
			for seat: int in range(state.seat_count()):
				if seat != state.turn:
					_give(step, seat, 1, Step.Reason.TEAS)
		Tiles.Kind.HANDOFF:
			_pass_tiles_along(step)


static func _pass_tiles_along(step: Step) -> void:
	var state := step.state
	var count := state.seat_count()
	var picked: Array[int] = []
	for hand: Array in state.hands:
		state.rng = Rng.advance(state.rng)
		picked.append(hand[Rng.pick(state.rng, hand.size())])
	for seat: int in range(count):
		state.hands[seat].erase(picked[seat])
		state.hands[seat].append(picked[(seat + count - 1) % count])
	step.events.append({"type": Step.Event.HANDED_OFF})


## Moves up to `count` tiles from the stock to a hand, refilling the stock when it runs out.
static func _give(step: Step, seat: int, count: int, reason: int) -> void:
	var state := step.state
	var drawn: Array[int] = []
	while drawn.size() < count:
		if state.stock.is_empty():
			_refill_stock(state)
			if state.stock.is_empty():
				break
			step.events.append({"type": Step.Event.RESHUFFLED})
		drawn.append(state.stock.pop_back())
	if drawn.is_empty():
		return
	state.hands[seat].append_array(drawn)
	step.events.append({"type": Step.Event.DREW, "seat": seat, "tiles": drawn, "reason": reason})


static func _refill_stock(state: GameState) -> void:
	for corner: int in range(2):
		var kept := state.top(corner)
		state.piles[corner].pop_back()
		state.stock.append_array(state.piles[corner])
		state.piles[corner] = [kept]
	state.rng = Rng.shuffle(state.stock, state.rng)


static func _end_turn(state: GameState) -> void:
	for corner: int in range(2):
		if state.closed_for[corner] == state.turn:
			state.closed_for[corner] = GameState.NOBODY
	state.turn = state.next_seat(state.turn)
	state.phase = GameState.Phase.PLAY
	state.drawn_tile = Tiles.NO_TILE


static func _finish(step: Step, winner: int) -> void:
	var state := step.state
	for seat: int in range(state.seat_count()):
		if seat != winner:
			state.scores[seat] += Tiles.hand_points(state.hands[seat])
	state.phase = GameState.Phase.OVER
	state.winner = winner
	state.drawn_tile = Tiles.NO_TILE
	state.knock_owed_by = GameState.NOBODY
	step.events.append({"type": Step.Event.ROUND_OVER, "winner": winner})


static func _lightest_seat(state: GameState) -> int:
	var best := 0
	for seat: int in range(1, state.seat_count()):
		if Tiles.hand_points(state.hands[seat]) < Tiles.hand_points(state.hands[best]):
			best = seat
	return best


static func _tiles_left(state: GameState) -> int:
	return state.stock.size() + state.piles[0].size() - 1 + state.piles[1].size() - 1


## Removes the first number tile that shares neither suit nor value with `other`.
static func _take_opener(stock: Array, other: int) -> int:
	for tile: int in stock:
		if Tiles.kind(tile) != Tiles.Kind.NUMBER:
			continue
		if other != Tiles.NO_TILE and (Tiles.suit(tile) == Tiles.suit(other) or Tiles.value(tile) == Tiles.value(other)):
			continue
		stock.erase(tile)
		return tile
	return Tiles.NO_TILE
