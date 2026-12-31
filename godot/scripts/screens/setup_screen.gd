class_name SetupScreen
extends Page
## How many neighbours, how good they are, and how long the match lasts.

signal changed(setup: Dictionary)
signal start_pressed

var _setup: Dictionary


func _init(setup: Dictionary) -> void:
	super("Yeni oyun")
	_setup = setup.duplicate()
	content.add_child(Ui.choice("Kaç komşuyla oynayacaksın?", [
		[1, "1", "Perihan Teyze"],
		[2, "2", "Perihan Teyze ve Rıza Bey"],
		[3, "3", "Perihan Teyze, Rıza Bey ve Defne"],
	], _setup["rivals"], _change.bind("rivals")))
	content.add_child(Ui.choice("Komşular ne kadar iyi oynasın?", [
		[Bot.Level.EASY, "Kolay", "Rastgele oynar, masaya vurmayı sık sık unuturlar."],
		[Bot.Level.MEDIUM, "Orta", "Büyük taşlardan önce kurtulurlar."],
		[Bot.Level.HARD, "Zor", "Çift kovalar, bitirmene izin vermezler."],
	], _setup["level"], _change.bind("level")))
	content.add_child(Ui.choice("Oyun ne kadar sürsün?", [
		[Scoring.Length.SINGLE, "Tek el", "Istakasını ilk boşaltan kazanır."],
		[Scoring.Length.LONG, "Uzun oyun", "Elde kalan taşlar ceza yazar. Biri %d cezaya ulaşınca en az cezalı olan kazanır." % Scoring.PENALTY_LIMIT],
	], _setup["length"], _change.bind("length")))

	var start := Ui.action_button("Oyunu başlat")
	start.pressed.connect(start_pressed.emit)
	footer.add_child(start)


func _change(value: int, key: String) -> void:
	_setup[key] = value
	changed.emit(_setup)
