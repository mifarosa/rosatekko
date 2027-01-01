class_name RoundResult
extends Sheet
## Who emptied the rack, and what the others were left with.

signal next_pressed
signal left

## Lets the last tile land before the sheet covers the table.
const LANDING_TIME := 0.65


func _init(state: GameState, length: int) -> void:
	super(false, LANDING_TIME)
	var is_long := length == Scoring.Length.LONG
	var match_over := Scoring.is_match_over(state, length)
	var winner := Scoring.match_winner(state) if match_over and is_long else state.winner
	content.add_child(Ui.paragraph(_headline(winner, match_over and is_long), 38, Palette.INK, Palette.display_font()))

	var rows := VBoxContainer.new()
	content.add_child(rows)
	var seats := range(state.seat_count())
	seats.sort_custom(func(a: int, b: int) -> bool:
		if is_long:
			return state.scores[a] < state.scores[b]
		return state.hands[a].size() < state.hands[b].size()
	)
	for seat: int in seats:
		rows.add_child(_seat_row(state, seat, is_long))
		var line := ColorRect.new()
		line.color = Palette.IVORY_SHADE
		line.custom_minimum_size = Vector2(0, 1)
		rows.add_child(line)

	var next := Ui.action_button("Bir daha oyna" if match_over else "Sonraki el")
	next.pressed.connect(next_pressed.emit)
	content.add_child(next)
	var leave := Ui.quiet_button("Ana ekrana dön")
	leave.pressed.connect(left.emit)
	content.add_child(leave)


func _headline(winner: int, is_match: bool) -> String:
	if is_match:
		return "Oyunu sen kazandın!" if winner == 0 else "Oyunu %s kazandı" % Texts.seat_name(winner)
	return "Eli sen bitirdin!" if winner == 0 else "Eli %s bitirdi" % Texts.seat_name(winner)


func _seat_row(state: GameState, seat: int, is_long: bool) -> HBoxContainer:
	var hand: Array = state.hands[seat]
	var row := HBoxContainer.new()
	row.custom_minimum_size = Vector2(0, 38)
	row.add_theme_constant_override("separation", 10)
	var who := Ui.label(Texts.seat_name(seat), 18, Palette.INK, Palette.bold_font())
	who.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	row.add_child(who)
	row.add_child(Ui.label("Istaka boş" if hand.is_empty() else "%d taş kaldı" % hand.size(), 16, Palette.INK))
	if is_long:
		var penalty := Tiles.hand_points(hand)
		var total := "Toplam %d" % state.scores[seat]
		if penalty > 0:
			total = "+%d, toplam %d" % [penalty, state.scores[seat]]
		var score := Ui.label(total, 16, Palette.INK, Palette.bold_font())
		score.custom_minimum_size = Vector2(136, 0)
		score.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
		row.add_child(score)
	return row
