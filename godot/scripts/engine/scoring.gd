class_name Scoring
## When a match ends and who has won it.

enum Length { SINGLE, LONG }

## In a long match, rounds continue until someone's penalty reaches this.
const PENALTY_LIMIT := 100


static func is_match_over(state: GameState, length: int) -> bool:
	if state.phase != GameState.Phase.OVER:
		return false
	return length == Length.SINGLE or state.scores.max() >= PENALTY_LIMIT


## The lowest penalty wins; the last round's winner takes a tie.
static func match_winner(state: GameState) -> int:
	var lowest: int = state.scores.min()
	if state.winner != GameState.NOBODY and state.scores[state.winner] == lowest:
		return state.winner
	return state.scores.find(lowest)
