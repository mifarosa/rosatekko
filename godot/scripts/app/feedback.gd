extends Node
## Sounds and vibration. Loaded once as the global `Feedback`.

const SOUNDS: Array[String] = ["clack", "draw", "rattle", "knock", "spoon", "slide", "pair", "win", "lose"]

## One sound per step: the most telling event wins, so effects never pile up.
const PRIORITY: Array[int] = [
	Step.Event.ROUND_OVER, Step.Event.BONUS, Step.Event.HANDED_OFF, Step.Event.CLOSED,
	Step.Event.KNOCKED, Step.Event.DREW, Step.Event.PLAYED,
]

var sound_on := true
var haptics_on := true

var _players := {}


func _ready() -> void:
	for sound: String in SOUNDS:
		var player := AudioStreamPlayer.new()
		player.stream = load("res://assets/sounds/%s.wav" % sound)
		add_child(player)
		_players[sound] = player


func configure(settings: Dictionary) -> void:
	sound_on = settings["sound"]
	haptics_on = settings["haptics"]


func play(sound: String) -> void:
	if sound_on and _players.has(sound):
		var player: AudioStreamPlayer = _players[sound]
		player.play()


func tap() -> void:
	_buzz(12)


func warn() -> void:
	_buzz(45)


func play_step(step: Step) -> void:
	for type: int in PRIORITY:
		var event := step.find(type)
		if not event.is_empty():
			play(_sound_for(event))
			return


func _sound_for(event: Dictionary) -> String:
	match event["type"]:
		Step.Event.ROUND_OVER:
			return "win" if event["winner"] == 0 else "lose"
		Step.Event.BONUS:
			return "pair"
		Step.Event.HANDED_OFF:
			return "slide"
		Step.Event.CLOSED:
			return "spoon"
		Step.Event.KNOCKED:
			return "knock"
		Step.Event.DREW:
			return "draw" if event["reason"] == Step.Reason.TURN else "rattle"
	return "clack"


func _buzz(milliseconds: int) -> void:
	if haptics_on and OS.has_feature("mobile"):
		Input.vibrate_handheld(milliseconds)
