class_name TableRunner
extends Node
## Runs one match: applies the player's actions, lets the neighbours think, and keeps the knock clock.
## Godot stops its timers while the app is in the background, so nobody plays behind the player's back.

signal stepped(step: Step)

const THINK_TIME := 1.15
const BONUS_TIME := 0.8
const RIVAL_KNOCK_TIME := 0.45
## How long the player has to knock before the next neighbour moves.
const KNOCK_WINDOW := 2.6
const AUTO_KNOCK_TIME := 0.35

var step: Step

var _setup: Dictionary
var _auto_knock: bool
var _dice := Dice.new(randi())
var _turn_timer := Timer.new()
var _knock_timer := Timer.new()
## Seat whose knock has already been decided, so that it is only decided once.
var _decided_seat := GameState.NOBODY


func _init(setup: Dictionary, auto_knock: bool) -> void:
	_setup = setup
	_auto_knock = auto_knock


func _ready() -> void:
	for timer: Timer in [_turn_timer, _knock_timer]:
		timer.one_shot = true
		add_child(timer)
	_turn_timer.timeout.connect(func() -> void: _commit(Bot.take_turn(step.state, _setup["level"], _dice)))
	_knock_timer.timeout.connect(func() -> void: _commit(Rules.knock(step.state, step.state.knock_owed_by)))


static func new_match(setup: Dictionary) -> GameState:
	return Rules.start_round(setup["rivals"] + 1, randi())


## Deals a fresh round, or picks up a saved one.
func begin(state: GameState) -> void:
	_commit(Step.new(state))


func next_round() -> void:
	var state := step.state
	if Scoring.is_match_over(state, _setup["length"]):
		begin(new_match(_setup))
	else:
		begin(Rules.start_round(state.seat_count(), randi(), state.scores, state.round_number + 1, state.round_number))


func play(tile: int, corner: int, suit: int = Tiles.Suit.NONE) -> void:
	_commit(Rules.play(step.state, tile, corner, suit))


func draw() -> void:
	_commit(Rules.draw(step.state))


func pass_turn() -> void:
	_commit(Rules.pass_turn(step.state))


func knock() -> void:
	_commit(Rules.knock(step.state, 0))


## A tap and a timer can come together; whichever is late is no longer legal and arrives here as null.
func _commit(next: Step) -> void:
	if next == null:
		return
	step = next
	_wind_clocks()
	stepped.emit(step)


func _wind_clocks() -> void:
	var state := step.state
	_turn_timer.stop()
	if state.turn != 0 and state.phase != GameState.Phase.OVER:
		var wait := THINK_TIME if state.phase == GameState.Phase.PLAY else BONUS_TIME
		_turn_timer.start(KNOCK_WINDOW if state.knock_owed_by == 0 else wait)

	var owed := state.knock_owed_by
	if owed == _decided_seat:
		return
	_decided_seat = owed
	_knock_timer.stop()
	if owed == 0 and _auto_knock:
		_knock_timer.start(AUTO_KNOCK_TIME)
	elif owed > 0 and _dice.roll() < Bot.KNOCK_MEMORY[_setup["level"]]:
		_knock_timer.start(RIVAL_KNOCK_TIME)
