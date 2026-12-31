class_name Step
extends RefCounted
## The outcome of one action: the new state and what happened on the way, in order.

## Each event is a dictionary with a "type" and these extra keys:
## PLAYED      seat, tile, corner
## DREW        seat, tiles, reason
## CLOSED      corner, seat
## BONUS, KNOCKED, PASSED  seat
## ROUND_OVER  winner
## HANDED_OFF, RESHUFFLED  nothing else
enum Event { PLAYED, DREW, CLOSED, HANDED_OFF, BONUS, KNOCKED, PASSED, RESHUFFLED, ROUND_OVER }

enum Reason { TURN, KIBITZ, TEAS, KNOCK }

var state: GameState
var events: Array[Dictionary] = []
## The state the action was taken in, or null right after a deal or a resume.
var previous: GameState


func _init(new_state: GameState, old_state: GameState = null) -> void:
	state = new_state
	previous = old_state


func find(type: int) -> Dictionary:
	for event: Dictionary in events:
		if event["type"] == type:
			return event
	return {}
