extends Control
## Opens the screens and keeps what they share: settings, statistics and the unfinished match.

var _screen: Control


func _ready() -> void:
	randomize()
	# Drawings are made large once and scaled down, which needs mipmaps to stay smooth.
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	theme = Theme.new()
	theme.default_font = Palette.body_font()
	Store.open()
	Feedback.configure(Store.read("settings"))
	show_home()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		if _screen is HomeScreen:
			get_tree().quit()
		else:
			show_home()


func show_home() -> void:
	var home := HomeScreen.new(_saved_state() != null, Store.read("stats"))
	home.resume_pressed.connect(_resume)
	home.new_pressed.connect(show_setup)
	home.rules_pressed.connect(show_rules)
	home.settings_pressed.connect(show_settings)
	_open(home)


func show_setup() -> void:
	var setup := SetupScreen.new(Store.read("setup"))
	setup.left.connect(show_home)
	setup.changed.connect(func(choice: Dictionary) -> void: Store.write("setup", choice))
	setup.start_pressed.connect(_start_new)
	_open(setup)


func show_rules() -> void:
	var rules := RulesScreen.new()
	rules.left.connect(show_home)
	_open(rules)


func show_settings() -> void:
	var settings := SettingsScreen.new(Store.read("settings"))
	settings.left.connect(show_home)
	settings.changed.connect(func(choice: Dictionary) -> void:
		Store.write("settings", choice)
		Feedback.configure(choice)
	)
	_open(settings)


func show_table(setup: Dictionary, state: GameState) -> void:
	var table := TableScreen.new(setup, state, Store.read("settings")["auto_knock"])
	table.left.connect(show_home)
	table.match_ended.connect(_record_match)
	table.progressed.connect(func(current: GameState) -> void:
		Store.write("game", {} if current == null else {"setup": setup, "state": current.to_save()})
	)
	_open(table)


func _start_new() -> void:
	var setup := Store.read("setup")
	show_table(setup, TableRunner.new_match(setup))


func _resume() -> void:
	show_table(Store.read("game")["setup"], _saved_state())


## The unfinished match, or null when there is none or the save is damaged.
func _saved_state() -> GameState:
	var game := Store.read("game")
	return GameState.from_save(game["state"]) if game.has_all(["setup", "state"]) else null


func _record_match(won: bool) -> void:
	var stats := Store.read("stats")
	stats["played"] += 1
	if won:
		stats["won"] += 1
	Store.write("stats", stats)


func _open(screen: Control) -> void:
	if _screen:
		_screen.queue_free()
	_screen = screen
	add_child(screen)
