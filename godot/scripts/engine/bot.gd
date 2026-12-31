class_name Bot
## Plays for a neighbour, using only what that seat could see at a real table.

enum Level { EASY, MEDIUM, HARD }

## Chance that a neighbour remembers to knock when it is down to one tile, by level.
const KNOCK_MEMORY: Array[float] = [0.6, 0.88, 1.0]


static func take_turn(state: GameState, level: int, dice: Dice) -> Step:
	var moves := Rules.legal_moves(state)
	if moves.is_empty():
		return Rules.pass_turn(state) if Rules.can_pass(state) else Rules.draw(state)

	var move := _pick_move(state, moves, level, dice)
	var suit: int = Tiles.Suit.NONE
	if Tiles.is_suitless(move.x):
		suit = _pick_suit(_hand_without(state, move.x), level, dice)
	return Rules.play(state, move.x, move.y, suit)


static func favourite_suit(hand: Array) -> int:
	var best := 0
	var best_count := -1
	for suit: int in Tiles.SUITS:
		var count := 0
		for tile: int in hand:
			if Tiles.suit(tile) == suit:
				count += 1
		if count > best_count:
			best = suit
			best_count = count
	return best


static func _pick_move(state: GameState, moves: Array[Vector2i], level: int, dice: Dice) -> Vector2i:
	if level == Level.EASY:
		return moves[int(dice.roll() * moves.size())]
	var best := moves[0]
	var best_score := -INF
	for move: Vector2i in moves:
		var score := _score_by_weight(move.x) if level == Level.MEDIUM else _score_by_position(state, move)
		# The jitter only breaks ties.
		score += dice.roll() * 0.01
		if score > best_score:
			best = move
			best_score = score
	return best


static func _pick_suit(hand: Array, level: int, dice: Dice) -> int:
	if level == Level.EASY:
		return Tiles.SUITS[int(dice.roll() * Tiles.SUITS.size())]
	return favourite_suit(hand)


## Medium: dump heavy tiles, keep suitless ones for when nothing else fits.
static func _score_by_weight(tile: int) -> float:
	return -1.0 if Tiles.is_suitless(tile) else float(Tiles.points(tile))


## Hard: keep the hand playable, chase pairs, and slow down whoever is close to winning.
static func _score_by_position(state: GameState, move: Vector2i) -> float:
	var tile := move.x
	var other := 1 - move.y
	var hand := _hand_without(state, tile)
	if hand.is_empty():
		return 1000.0

	var next_count: int = state.hands[state.next_seat(state.turn)].size()
	var lowest_rival := Tiles.COUNT
	for seat: int in range(state.seat_count()):
		if seat != state.turn:
			lowest_rival = mini(lowest_rival, state.hands[seat].size())
	var danger := 3.0 if next_count <= 2 else (1.5 if next_count <= 4 else 1.0)

	var suit := favourite_suit(hand) if Tiles.is_suitless(tile) else Tiles.suit(tile)
	var playable := 0
	for held: int in hand:
		if Rules.fits(held, suit, tile) or Rules.fits(held, state.suits[other], state.top(other)):
			playable += 1
	var score := Tiles.points(tile) * 0.15
	score += playable * 1.2

	match Tiles.kind(tile):
		Tiles.Kind.NUMBER:
			if playable > 0 and Tiles.value(tile) == Tiles.value(state.top(other)):
				score += 6.0
		Tiles.Kind.KIBITZ:
			score += 2.0 * danger
		Tiles.Kind.SPOON:
			score += 1.2 * danger
		Tiles.Kind.HANDOFF:
			score += 1.0 if hand.size() > lowest_rival else -1.0
		Tiles.Kind.TEAS:
			score += 6.0 if lowest_rival <= 2 else -4.0
		Tiles.Kind.OKEY:
			score += 0.0 if lowest_rival <= 2 or hand.size() <= 2 else -8.0
	return score


static func _hand_without(state: GameState, tile: int) -> Array:
	var hand := state.hands[state.turn].duplicate()
	hand.erase(tile)
	return hand
