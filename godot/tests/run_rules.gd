extends SceneTree
## godot --headless --path godot --script res://tests/run_rules.gd
## Exits with 1 when anything fails.

const TESTS: Array[String] = [
	"test_set", "test_openers", "test_matching", "test_spoon", "test_kibitz", "test_teas", "test_handoff",
	"test_pair", "test_drawn_tile", "test_knock", "test_empty_rack", "test_stuck_round", "test_last_tiles",
	"test_long_match", "test_save", "test_bots", "test_parity",
]

const CAY := Tiles.Suit.CAY
const SIMIT := Tiles.Suit.SIMIT
const NAZAR := Tiles.Suit.NAZAR
const KAHVE := Tiles.Suit.KAHVE

var passed := 0
var failed := 0


func _initialize() -> void:
	for test: String in TESTS:
		if call(test) != true:
			failed += 1
			printerr("FAIL %s did not finish" % test)
	print("Results: %d passed, %d failed" % [passed, failed])
	quit(1 if failed > 0 else 0)


func check(ok: bool, label: String) -> void:
	if ok:
		passed += 1
	else:
		failed += 1
		printerr("FAIL %s" % label)


## A hand-made table. `tops` are the two open corners; the stock may be left empty.
func table(hands: Array, tops: Array, stock: Array = []) -> GameState:
	var state := GameState.new()
	state.hands.assign(hands)
	state.stock.assign(stock)
	for hand: Array in hands:
		state.scores.append(0)
	state.piles = [[tops[0]], [tops[1]]]
	state.suits = [Tiles.suit(tops[0]), Tiles.suit(tops[1])]
	state.rng = 1
	return state


func plenty() -> Array:
	return range(Tiles.number(KAHVE, 1), Tiles.number(KAHVE, 9))


func n(suit: int, value: int) -> int:
	return Tiles.number(suit, value)


func special(kind: int, suit: int = 0) -> int:
	return Tiles.special(kind, suit)


func hand_sizes(state: GameState) -> Array:
	var sizes := []
	for hand: Array in state.hands:
		sizes.append(hand.size())
	return sizes


func test_set() -> bool:
	var count := {}
	for tile: int in range(Tiles.COUNT):
		var key := "%d %d %d" % [Tiles.kind(tile), Tiles.suit(tile), Tiles.value(tile)]
		count[key] = count.get(key, 0) + 1
	check(count["0 0 1"] == 2 and count["0 3 13"] == 2, "two of each number")
	check(count["1 1 0"] == 3 and count["2 2 0"] == 3 and count["3 3 0"] == 2, "special tiles per suit")
	check(count["4 -1 0"] == 4 and count["5 -1 0"] == 4, "suitless tiles")
	check(count.size() == 52 + 12 + 2, "no unknown tile")
	return true


func test_openers() -> bool:
	var clean := true
	for seed_value: int in range(300):
		var state := Rules.start_round(4, seed_value)
		var a := state.top(0)
		var b := state.top(1)
		clean = clean and Tiles.kind(a) == Tiles.Kind.NUMBER and Tiles.kind(b) == Tiles.Kind.NUMBER
		clean = clean and Tiles.suit(a) != Tiles.suit(b) and Tiles.value(a) != Tiles.value(b)
		clean = clean and state.has_every_tile_once()
	check(clean, "corners open on two different numbers")
	return true


func test_matching() -> bool:
	var state := table([[], []], [n(CAY, 3), special(Tiles.Kind.SPOON, SIMIT)])
	check(Rules.can_play_on(state, n(CAY, 7), 0), "same suit")
	check(Rules.can_play_on(state, n(NAZAR, 3), 0), "same number")
	check(not Rules.can_play_on(state, n(NAZAR, 4), 0), "neither")
	check(Rules.can_play_on(state, special(Tiles.Kind.SPOON, KAHVE), 1), "same kind")
	check(not Rules.can_play_on(state, special(Tiles.Kind.HANDOFF, KAHVE), 1), "other kind")
	check(Rules.can_play_on(state, special(Tiles.Kind.TEAS), 1), "teas on an open corner")
	return true


func test_spoon() -> bool:
	var spoon := special(Tiles.Kind.SPOON, CAY)
	var start := table([[spoon, n(CAY, 1), n(CAY, 2)], [n(CAY, 5), n(SIMIT, 5)], [n(CAY, 6), n(CAY, 7)]], [n(CAY, 3), n(SIMIT, 8)], plenty())
	var closed := Rules.play(start, spoon, 0).state
	check(closed.closed_for[0] == 1, "closed for the next seat")
	check(not Rules.can_play_on(closed, n(CAY, 5), 0), "a number cannot enter")
	check(not Rules.can_play_on(closed, special(Tiles.Kind.TEAS), 0), "teas cannot enter")
	check(Rules.can_play_on(closed, special(Tiles.Kind.OKEY), 0), "the okey can")
	var after := Rules.play(closed, n(SIMIT, 5), 1).state
	check(after.turn == 2 and after.closed_for[0] == GameState.NOBODY, "open again one turn later")
	return true


func test_kibitz() -> bool:
	var tile := special(Tiles.Kind.KIBITZ, CAY)
	var next := Rules.play(table([[tile, n(CAY, 1), n(CAY, 2)], [n(CAY, 5)]], [n(CAY, 3), n(SIMIT, 8)], plenty()), tile, 0).state
	check(next.hands[1].size() == 3, "two tiles for the next seat")
	check(next.turn == 1 and next.phase == GameState.Phase.PLAY, "which still plays")
	return true


func test_teas() -> bool:
	var tile := special(Tiles.Kind.TEAS)
	var start := table([[tile, n(CAY, 1), n(CAY, 2)], [n(CAY, 5)], [n(CAY, 6)]], [n(CAY, 3), n(SIMIT, 8)], plenty())
	var next := Rules.play(start, tile, 1, NAZAR).state
	check(hand_sizes(next) == [2, 2, 2], "one tile for every rival")
	check(next.suits[1] == NAZAR, "the chosen suit counts")
	check(Rules.play(start, tile, 1) == null, "a suit is required")
	return true


func test_handoff() -> bool:
	var tile := special(Tiles.Kind.HANDOFF, CAY)
	var next := Rules.play(table([[tile, n(CAY, 1), n(CAY, 2)], [n(SIMIT, 5)], [n(NAZAR, 6)]], [n(CAY, 3), n(SIMIT, 8)], plenty()), tile, 0).state
	check(hand_sizes(next) == [2, 1, 1], "hand sizes stay")
	check(next.hands[2][0] == n(SIMIT, 5) and next.hands[0].has(n(NAZAR, 6)), "each tile moves one seat on")
	return true


func test_pair() -> bool:
	var five := n(CAY, 5)
	var step := Rules.play(table([[five, n(CAY, 1), n(CAY, 2)], [n(CAY, 7)]], [n(CAY, 3), n(SIMIT, 5)], plenty()), five, 0)
	check(step.state.phase == GameState.Phase.BONUS and step.state.turn == 0, "a pair keeps the turn")
	check(not Rules.can_draw(step.state), "no drawing on a bonus")
	check(Rules.pass_turn(step.state).state.turn == 1, "the bonus is optional")
	return true


func test_drawn_tile() -> bool:
	var good := Rules.draw(table([[n(NAZAR, 1), n(NAZAR, 2)], [n(CAY, 7)]], [n(CAY, 3), n(SIMIT, 5)], [n(CAY, 8)])).state
	check(good.phase == GameState.Phase.DRAWN and Rules.can_pass(good), "a fitting tile may be kept")
	check(Rules.legal_moves(good) == [Vector2i(n(CAY, 8), 0)], "only the drawn tile may be played")
	var bad := Rules.draw(table([[n(NAZAR, 1), n(NAZAR, 2)], [n(CAY, 7)]], [n(CAY, 3), n(SIMIT, 5)], [n(KAHVE, 8)])).state
	check(bad.turn == 1, "an unplayable tile ends the turn")
	return true


func test_knock() -> bool:
	var start := table([[n(CAY, 1), n(CAY, 2)], [n(CAY, 7), n(CAY, 8)]], [n(CAY, 3), n(SIMIT, 5)], plenty())
	var down := Rules.play(start, n(CAY, 1), 0).state
	check(down.knock_owed_by == 0, "one tile left means a knock is owed")
	check(Rules.play(down, n(CAY, 7), 0).state.hands[0].size() == 3, "forgetting costs two tiles")
	var knocked := Rules.knock(down, 0).state
	check(Rules.play(knocked, n(CAY, 7), 0).state.hands[0].size() == 1, "knocking costs nothing")
	check(Rules.knock(knocked, 0) == null, "no second knock")
	return true


func test_empty_rack() -> bool:
	var rival := [n(CAY, 7), special(Tiles.Kind.SPOON, CAY), special(Tiles.Kind.OKEY)]
	var end := Rules.play(table([[n(CAY, 1)], rival], [n(CAY, 3), n(SIMIT, 5)], plenty()), n(CAY, 1), 0).state
	check(end.phase == GameState.Phase.OVER and end.winner == 0, "an empty rack wins")
	check(end.scores == [0, 37], "rivals score what they hold")
	check(Rules.draw(end) == null and Rules.legal_moves(end).is_empty(), "nothing moves after the end")
	return true


func test_stuck_round() -> bool:
	var state := table([[n(NAZAR, 8)], [n(NAZAR, 2)]], [n(CAY, 3), n(SIMIT, 5)])
	check(not Rules.can_draw(state), "nothing left to draw")
	state = Rules.pass_turn(Rules.pass_turn(state).state).state
	check(state.phase == GameState.Phase.OVER and state.winner == 1, "the lightest hand wins")
	return true


func test_last_tiles() -> bool:
	# Seat 1 forgot to knock and the penalty takes the only tiles seat 0 could have drawn.
	var state := table([[n(NAZAR, 8), n(NAZAR, 9)], [n(NAZAR, 2)]], [n(CAY, 3), n(SIMIT, 5)], [n(KAHVE, 1), n(KAHVE, 2)])
	state.knock_owed_by = 1
	var next := Rules.draw(state).state
	check(hand_sizes(next) == [2, 3], "the penalty comes first")
	check(next.turn == 0 and next.phase == GameState.Phase.PLAY and Rules.can_pass(next), "the seat may pass instead")
	return true


func test_long_match() -> bool:
	var state := table([[], []], [n(CAY, 3), n(SIMIT, 5)])
	state.phase = GameState.Phase.OVER
	state.winner = 0
	state.scores.assign([60, 99])
	check(Scoring.is_match_over(state, Scoring.Length.SINGLE), "a single round is a match")
	check(not Scoring.is_match_over(state, Scoring.Length.LONG), "a long match goes on")
	state.scores.assign([60, 104])
	check(Scoring.is_match_over(state, Scoring.Length.LONG), "until the limit")
	check(Scoring.match_winner(state) == 0, "the lowest penalty wins")
	return true


func test_save() -> bool:
	var state := Rules.start_round(3, 5)
	var copy := GameState.from_save(state.to_save())
	check(copy != null and digest(copy) == digest(state), "a round survives saving")
	var damaged := state.to_save()
	damaged["stock"].pop_back()
	check(GameState.from_save(damaged) == null, "a damaged save is refused")
	return true


## Plays a whole round with neighbours of mixed levels and returns the digest of every state.
func play_out(seed_value: int) -> Array:
	var dice := Dice.new(seed_value)
	var state := Rules.start_round(2 + seed_value % 3, seed_value)
	var seen := [digest(state)]
	while state.phase != GameState.Phase.OVER and seen.size() < 3000:
		var level := (state.turn + seed_value) % 3
		state = Bot.take_turn(state, level, dice).state
		if state.knock_owed_by != GameState.NOBODY and dice.roll() < Bot.KNOCK_MEMORY[level]:
			state = Rules.knock(state, state.knock_owed_by).state
		if not state.has_every_tile_once():
			return []
		seen.append(digest(state))
	return seen


func test_bots() -> bool:
	var clean := true
	for seed_value: int in range(1, 101):
		var seen := play_out(seed_value)
		clean = clean and seen.size() > 1 and seen.size() < 3000
	check(clean, "bots finish every round without losing a tile")
	return true


## Every state of 60 recorded matches must be identical to the original TypeScript rules.
func test_parity() -> bool:
	var records: Array = JSON.parse_string(FileAccess.get_file_as_string("res://tests/parity.json"))
	check(records.size() == 60, "60 recorded matches")
	for record: Dictionary in records:
		var seed_value := int(record["seed"])
		check(" ".join(play_out(seed_value)) == record["steps"], "match %d replays the same" % seed_value)
	return true


func digest(state: GameState) -> String:
	var parts: Array[String] = []
	for seat: int in range(state.seat_count()):
		for tile: int in state.hands[seat]:
			parts.append(str(tile))
		parts.append("h")
		parts.append(str(state.scores[seat]))
	for tile: int in state.stock:
		parts.append(str(tile))
	parts.append("s")
	for corner: int in range(2):
		for tile: int in state.piles[corner]:
			parts.append(str(tile))
		parts.append("c")
		parts.append(str(state.suits[corner]))
		parts.append(str(state.closed_for[corner]))
	for number: int in [state.turn, state.phase, state.drawn_tile, state.knock_owed_by, state.winner, state.rng]:
		parts.append(str(number))
	return ",".join(parts).md5_text().left(8)
