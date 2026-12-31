class_name Texts
## Every word the player reads. Tiles are called by colour, the way okey players do.

## By Tiles.Suit.
const SUITS: Array[String] = ["Kırmızı", "Sarı", "Mavi", "Siyah"]
## What the symbol under the number shows, so colour is never the only clue.
const SYMBOLS: Array[String] = ["çay", "simit", "nazar boncuğu", "cezve"]
const SUIT_GLYPHS: Array[String] = ["cay", "simit", "nazar", "kahve"]

## By Tiles.Kind; the first entry belongs to plain numbers.
const KINDS: Array[String] = ["", "Kaşık", "Yancılar", "Elden Ele", "Okey", "Çaylar Benden"]
const KIND_GLYPHS: Array[String] = ["", "spoon", "kibitz", "handoff", "okey", "teas"]
const KIND_RULES: Array[String] = [
	"",
	"Attığın köşe, sıradaki oyuncuya bir tur kapanır.",
	"Sıradakinin yanına iki yancı oturur: iki taş alır, sonra yine oynar.",
	"Herkes ıstakasından rastgele bir taşı sıradakine verir.",
	"Her köşeye atılır, kapalıysa bile. Yeni rengi sen seçersin.",
	"Açık her köşeye atılır. Rengi sen seçersin, diğer herkes birer taş alır.",
]

const SEATS: Array[String] = ["Sen", "Perihan Teyze", "Rıza Bey", "Defne"]
const FACES: Array[String] = ["perihan", "riza", "defne"]

const CORNERS: Array[String] = ["Sol köşe", "Sağ köşe"]
const TO_CORNER: Array[String] = ["sol köşeye", "sağ köşeye"]


static func tile_name(tile: int) -> String:
	var kind := Tiles.kind(tile)
	if Tiles.is_suitless(tile):
		return KINDS[kind]
	var what := str(Tiles.value(tile)) if kind == Tiles.Kind.NUMBER else KINDS[kind]
	return "%s %s" % [SUITS[Tiles.suit(tile)], what]


static func seat_name(seat: int) -> String:
	return SEATS[seat]


## One line for the table, or an empty string when the event needs no words.
static func event_line(event: Dictionary) -> String:
	var seat: int = event.get("seat", GameState.NOBODY)
	var is_me := seat == 0
	var who := "" if seat == GameState.NOBODY else seat_name(seat)
	match event["type"]:
		Step.Event.PLAYED:
			var thrown := tile_name(event["tile"])
			var where: String = TO_CORNER[event["corner"]]
			return "%s %s gitti." % [thrown, where] if is_me else "%s %s %s attı." % [who, where, thrown]
		Step.Event.DREW:
			return _draw_line(event["reason"], is_me, who)
		Step.Event.CLOSED:
			var corner: String = CORNERS[event["corner"]]
			return "%s bu tur sana kapalı." % corner if is_me else "%s kapandı. Sırada %s var." % [corner, who]
		Step.Event.HANDED_OFF:
			return "Elden ele! Herkes sıradakine bir taş verdi."
		Step.Event.BONUS:
			return "Çift yaptın!" if is_me else "%s çift yaptı." % who
		Step.Event.KNOCKED:
			return "Masaya vurdun. Son taşın!" if is_me else "%s masaya vurdu. Son taşı!" % who
		Step.Event.PASSED:
			return "Sıranı geçtin." if is_me else "%s geçti." % who
	return ""


static func _draw_line(reason: int, is_me: bool, who: String) -> String:
	match reason:
		Step.Reason.TURN:
			return "Ortadan bir taş çektin." if is_me else "%s ortadan taş çekti." % who
		Step.Reason.KIBITZ:
			return "Yancılar yanına oturdu: iki taş." if is_me else "Yancılar oturdu: %s iki taş aldı." % who
		Step.Reason.TEAS:
			return "Çaylar geldi! Diğer herkes birer taş aldı."
	return "Masaya vurmayı unuttun: iki taş." if is_me else "%s masaya vurmayı unuttu: iki taş." % who
