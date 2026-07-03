"""
Curated canonical seed data for the Grand Line Codex.

All facts are hand-curated from widely-cited canon (manga panels / SBS / databooks).
Bounties reflect post-Wano values. Image fields are intentionally left as external
wiki links only — we never rehost copyrighted art.

Run:  python -m app.seed       (drops + recreates + reseeds)
"""
from __future__ import annotations

import json
import os
from sqlmodel import Session, select
from .database import reset_db, ENGINE
from .models import (
    Race, Island, Saga, Arc, Crew, DevilFruit, Haki, Sword, Character,
    Bounty, Attack, TimelineEvent, GlossaryTerm, CharacterCrew, CharacterHaki,
    Relationship, CoverStory,
)

B = 1  # readability alias for berry amounts


# ---------------------------------------------------------------------------
# RACES
# ---------------------------------------------------------------------------
RACES = [
    dict(slug="human", name="Human", description="The most common race across the Blues and the Grand Line.", traits="Average lifespan; widest cultural variety.", homeland="Worldwide"),
    dict(slug="fish-man", name="Fish-Man", name_jp="魚人", description="Aquatic humanoids descended from fish, ten times stronger than humans on land and far stronger underwater.", traits="Fish-Man Karate; can breathe underwater.", homeland="Fish-Man Island"),
    dict(slug="merfolk", name="Merfolk", name_jp="人魚", description="Fish-tailed humanoids; mermaids' tails split into legs at age 30.", traits="Can speak to and command sea creatures (royal line).", homeland="Fish-Man Island"),
    dict(slug="giant", name="Giant", name_jp="巨人族", description="Towering warriors famed for the warrior nation of Elbaf.", traits="Lifespan of roughly three centuries; immense strength.", homeland="Elbaf"),
    dict(slug="mink", name="Mink", name_jp="ミンク族", description="Anthropomorphic animal tribe of Zou; masters of Electro.", traits="Sulong transformation under a full moon.", homeland="Zou (Mokomo Dukedom)"),
    dict(slug="skypiean", name="Skypiean", name_jp="スカイピア人", description="Winged sky-dwellers native to the islands above the Blue Sea.", traits="Small antenna-like wings.", homeland="Skypiea"),
    dict(slug="lunarian", name="Lunarian", name_jp="月の獅子", description="Near-extinct race that once lived on the moon; can generate fire and survive almost anything.", traits="Black wings and a flame on the back.", homeland="The Moon / Red Line"),
    dict(slug="three-eye", name="Three-Eye Tribe", name_jp="三つ目族", description="Rare tribe whose third eye, once awakened, can read the Poneglyphs.", traits="A dormant third eye.", homeland="Totto Land", spoiler_chapter=847),
    dict(slug="dwarf", name="Dwarf (Tontatta)", name_jp="小人族", description="Tiny, immensely strong and fast people of the Tontatta Kingdom.", traits="Gullible; superhuman strength for their size.", homeland="Green Bit / Dressrosa"),
    dict(slug="buccaneer", name="Buccaneer", description="A nearly wiped-out giant-blooded race tied to the legend of the Sun God Nika.", traits="Large frame; connection to Nika.", homeland="Unknown", canon_tier="implied", spoiler_chapter=1098),
]


# ---------------------------------------------------------------------------
# ISLANDS  (map_x / map_y are 0..100 stylized coordinates for the world map)
# ---------------------------------------------------------------------------
ISLANDS = [
    dict(slug="foosha", name="Foosha Village", region="East_Blue", sea="East Blue", map_x=8, map_y=70, climate_or_type="Coastal village", description="Luffy's home village, where Shanks gave him the straw hat."),
    dict(slug="shells-town", name="Shells Town", region="East_Blue", sea="East Blue", map_x=12, map_y=64, climate_or_type="Marine base town", description="A Marine base town where Luffy freed and recruited Zoro."),
    dict(slug="orange-town", name="Orange Town", region="East_Blue", sea="East Blue", map_x=10, map_y=58, climate_or_type="Town"),
    dict(slug="syrup", name="Syrup Village", region="East_Blue", sea="East Blue", map_x=14, map_y=72, climate_or_type="Village", description="Usopp's hometown and home of the Going Merry."),
    dict(slug="baratie", name="Baratie", region="East_Blue", sea="East Blue", map_x=16, map_y=60, climate_or_type="Floating restaurant", description="The sea-restaurant where Sanji worked under Zeff."),
    dict(slug="conomi", name="Conomi Islands (Arlong Park)", region="East_Blue", sea="East Blue", map_x=18, map_y=66, climate_or_type="Islands", description="Nami's homeland, ruled by the Arlong Pirates."),
    dict(slug="loguetown", name="Loguetown", region="East_Blue", sea="East Blue", map_x=20, map_y=62, climate_or_type="The town of the beginning and the end", description="Where Gol D. Roger was born and executed."),
    dict(slug="reverse-mountain", name="Reverse Mountain", region="Grand_Line", sea="Paradise", map_x=30, map_y=50, climate_or_type="Mountain", description="The only safe entry to the Grand Line."),
    dict(slug="whisky-peak", name="Whisky Peak", region="Grand_Line", sea="Paradise", map_x=34, map_y=46, climate_or_type="Cactus town"),
    dict(slug="little-garden", name="Little Garden", region="Grand_Line", sea="Paradise", map_x=36, map_y=54, climate_or_type="Prehistoric island", description="A primeval island of dinosaurs and dueling giants."),
    dict(slug="drum", name="Drum Island", region="Grand_Line", sea="Paradise", map_x=38, map_y=42, climate_or_type="Winter island", description="Snowy kingdom; Chopper and Dr. Kureha's home. Later Sakura Kingdom."),
    dict(slug="alabasta", name="Alabasta", region="Grand_Line", sea="Paradise", map_x=40, map_y=58, climate_or_type="Desert kingdom", description="Vivi's desert homeland, destabilized by Crocodile's Baroque Works."),
    dict(slug="jaya", name="Jaya", region="Grand_Line", sea="Paradise", map_x=43, map_y=48, climate_or_type="Island", description="Half-sunken island; gateway to the sky via the Knock-Up Stream."),
    dict(slug="skypiea", name="Skypiea", region="Sky", sea="White Sea", map_x=45, map_y=20, climate_or_type="Sky island", description="A 10,000-meter-high sky island ruled by 'God' Enel."),
    dict(slug="water-7", name="Water 7", region="Grand_Line", sea="Paradise", map_x=48, map_y=52, climate_or_type="City of water", description="Shipwrights' city (modeled on Venice); birthplace of the Thousand Sunny."),
    dict(slug="enies-lobby", name="Enies Lobby", region="Grand_Line", sea="Paradise", map_x=50, map_y=46, climate_or_type="Judicial island", description="The World Government's island of judgment, where Robin declared 'I want to live!'"),
    dict(slug="thriller-bark", name="Thriller Bark", region="Grand_Line", sea="Florian Triangle", map_x=52, map_y=56, climate_or_type="Giant ghost ship", description="A colossal ship-island in the foggy Florian Triangle."),
    dict(slug="sabaody", name="Sabaody Archipelago", region="Grand_Line", sea="Paradise", map_x=55, map_y=50, climate_or_type="Mangrove archipelago", description="Lawless mangrove islands at the foot of the Red Line; the Straw Hats were scattered here."),
    dict(slug="amazon-lily", name="Amazon Lily", region="Calm_Belt", sea="Calm Belt", map_x=53, map_y=60, climate_or_type="Island of women", description="Home of the Kuja warriors, ruled by Boa Hancock."),
    dict(slug="impel-down", name="Impel Down", region="Calm_Belt", sea="Calm Belt", map_x=57, map_y=44, climate_or_type="Underwater prison", description="The World Government's great undersea prison."),
    dict(slug="marineford", name="Marineford", region="Grand_Line", sea="Paradise", map_x=58, map_y=50, climate_or_type="Marine Headquarters", description="Former Marine HQ; site of the Paramount War."),
    dict(slug="fish-man-island", name="Fish-Man Island", region="Grand_Line", sea="New World gateway", map_x=60, map_y=72, climate_or_type="Undersea island", description="A kingdom 10,000 meters beneath the sea, under the Red Line."),
    dict(slug="punk-hazard", name="Punk Hazard", region="New_World", sea="New World", map_x=66, map_y=40, climate_or_type="Fire & ice island", description="A government-banned island split between burning and frozen halves."),
    dict(slug="dressrosa", name="Dressrosa", region="New_World", sea="New World", map_x=70, map_y=54, climate_or_type="Kingdom of passion", description="Doflamingo's kingdom (modeled on Spain), hiding the Tontatta dwarves and a SMILE factory."),
    dict(slug="zou", name="Zou", region="New_World", sea="New World", map_x=74, map_y=46, climate_or_type="Living elephant", description="A nation on the back of a 1,000-year-old wandering elephant; home of the Minks."),
    dict(slug="whole-cake", name="Whole Cake Island", region="New_World", sea="Totto Land", map_x=78, map_y=58, climate_or_type="Confectionery island", description="The seat of Big Mom's Totto Land."),
    dict(slug="wano", name="Wano Country", region="New_World", sea="New World", map_x=82, map_y=44, climate_or_type="Isolated samurai land", description="A closed samurai nation (modeled on Edo Japan), occupied by Kaido and Orochi."),
    dict(slug="egghead", name="Egghead", region="New_World", sea="New World", map_x=86, map_y=50, climate_or_type="Future island", description="Dr. Vegapunk's futuristic island laboratory.", spoiler_chapter=1061),
    dict(slug="mary-geoise", name="Mary Geoise", region="Grand_Line", sea="Red Line summit", map_x=56, map_y=52, climate_or_type="Holy Land", description="The Celestial Dragons' capital atop the Red Line; seat of the World Government."),
    dict(slug="laugh-tale", name="Laugh Tale", region="New_World", sea="New World", map_x=95, map_y=50, climate_or_type="The final island", description="The last island of the Grand Line, reached only by reading all four Road Poneglyphs. Roger's crew found the One Piece here.", canon_tier="confirmed", spoiler_chapter=967),
]


# ---------------------------------------------------------------------------
# SAGAS & ARCS
# ---------------------------------------------------------------------------
SAGAS = [
    dict(slug="east-blue", name="East Blue Saga", order_index=1, start_chapter=1, end_chapter=100),
    dict(slug="alabasta", name="Alabasta Saga", order_index=2, start_chapter=101, end_chapter=217),
    dict(slug="sky-island", name="Sky Island Saga", order_index=3, start_chapter=218, end_chapter=302),
    dict(slug="water-7", name="Water 7 Saga", order_index=4, start_chapter=303, end_chapter=441),
    dict(slug="thriller-bark", name="Thriller Bark Saga", order_index=5, start_chapter=442, end_chapter=489),
    dict(slug="summit-war", name="Summit War Saga", order_index=6, start_chapter=490, end_chapter=597),
    dict(slug="fish-man-island", name="Fish-Man Island Saga", order_index=7, start_chapter=598, end_chapter=653),
    dict(slug="dressrosa", name="Dressrosa Saga", order_index=8, start_chapter=654, end_chapter=801),
    dict(slug="whole-cake", name="Whole Cake Island Saga", order_index=9, start_chapter=802, end_chapter=908),
    dict(slug="wano", name="Wano Country Saga", order_index=10, start_chapter=909, end_chapter=1057),
    dict(slug="final", name="Final Saga", order_index=11, start_chapter=1058, end_chapter=0),
]

# arc: (slug, name, saga_slug, order, start_ch, end_ch, island_slug, spoiler_ch)
ARCS = [
    ("romance-dawn", "Romance Dawn", "east-blue", 1, 1, 7, "foosha", 0),
    ("orange-town", "Orange Town", "east-blue", 2, 8, 21, "orange-town", 0),
    ("syrup-village", "Syrup Village", "east-blue", 3, 22, 41, "syrup", 0),
    ("baratie", "Baratie", "east-blue", 4, 42, 68, "baratie", 0),
    ("arlong-park", "Arlong Park", "east-blue", 5, 69, 95, "conomi", 0),
    ("loguetown", "Loguetown", "east-blue", 6, 96, 100, "loguetown", 0),
    ("reverse-mountain", "Reverse Mountain", "alabasta", 1, 101, 105, "reverse-mountain", 0),
    ("whisky-peak", "Whisky Peak", "alabasta", 2, 106, 114, "whisky-peak", 0),
    ("little-garden", "Little Garden", "alabasta", 3, 115, 129, "little-garden", 0),
    ("drum-island", "Drum Island", "alabasta", 4, 130, 154, "drum", 0),
    ("alabasta", "Alabasta", "alabasta", 5, 155, 217, "alabasta", 0),
    ("jaya", "Jaya", "sky-island", 1, 218, 236, "jaya", 0),
    ("skypiea", "Skypiea", "sky-island", 2, 237, 302, "skypiea", 0),
    ("long-ring", "Long Ring Long Land", "water-7", 1, 303, 321, None, 0),
    ("water-7", "Water 7", "water-7", 2, 322, 374, "water-7", 0),
    ("enies-lobby", "Enies Lobby", "water-7", 3, 375, 430, "enies-lobby", 0),
    ("post-enies", "Post-Enies Lobby", "water-7", 4, 431, 441, "water-7", 0),
    ("thriller-bark", "Thriller Bark", "thriller-bark", 1, 442, 489, "thriller-bark", 0),
    ("sabaody", "Sabaody Archipelago", "summit-war", 1, 490, 513, "sabaody", 0),
    ("amazon-lily", "Amazon Lily", "summit-war", 2, 514, 524, "amazon-lily", 0),
    ("impel-down", "Impel Down", "summit-war", 3, 525, 549, "impel-down", 0),
    ("marineford", "Marineford", "summit-war", 4, 550, 580, "marineford", 550),
    ("post-war", "Post-War", "summit-war", 5, 581, 597, "marineford", 0),
    ("return-sabaody", "Return to Sabaody", "fish-man-island", 1, 598, 602, "sabaody", 0),
    ("fish-man-island", "Fish-Man Island", "fish-man-island", 2, 603, 653, "fish-man-island", 0),
    ("punk-hazard", "Punk Hazard", "dressrosa", 1, 654, 699, "punk-hazard", 0),
    ("dressrosa", "Dressrosa", "dressrosa", 2, 700, 801, "dressrosa", 0),
    ("zou", "Zou", "whole-cake", 1, 802, 824, "zou", 0),
    ("whole-cake", "Whole Cake Island", "whole-cake", 2, 825, 902, "whole-cake", 0),
    ("levely", "Levely (Reverie)", "whole-cake", 3, 903, 908, "mary-geoise", 903),
    ("wano", "Wano Country", "wano", 1, 909, 1057, "wano", 0),
    ("egghead", "Egghead", "final", 1, 1058, 0, "egghead", 1058),
]


# ---------------------------------------------------------------------------
# CREWS / ORGANIZATIONS
# ---------------------------------------------------------------------------
CREWS = [
    dict(slug="straw-hat", name="Straw Hat Pirates", name_jp="麦わらの一味", org_type="pirate_crew", captain_name="Monkey D. Luffy", status="active", base_island_slug=None, description="Luffy's crew, sailing the Thousand Sunny toward Laugh Tale. Each member chases an impossible dream."),
    dict(slug="marines", name="Marines", name_jp="海軍", org_type="marines", captain_name="Fleet Admiral Sakazuki", status="active", description="The World Government's naval military force, upholding 'Absolute Justice'."),
    dict(slug="world-government", name="World Government", name_jp="世界政府", org_type="government", captain_name="The Five Elders / Imu", status="active", description="The supranational alliance of over 170 nations that rules the world.", spoiler_chapter=908),
    dict(slug="revolutionary-army", name="Revolutionary Army", name_jp="革命軍", org_type="revolutionary", captain_name="Monkey D. Dragon", status="active", description="Dragon's organization seeking to overthrow the World Government and the Celestial Dragons."),
    dict(slug="cipher-pol", name="Cipher Pol (CP9 / CP0)", org_type="cipher_pol", captain_name="Various", status="active", description="The World Government's secret intelligence and assassination agencies."),
    dict(slug="roger-pirates", name="Roger Pirates", name_jp="ロジャー海賊団", org_type="pirate_crew", captain_name="Gol D. Roger", status="disbanded", description="The only crew to ever reach Laugh Tale and find the One Piece.", spoiler_chapter=0),
    dict(slug="whitebeard", name="Whitebeard Pirates", name_jp="白ひげ海賊団", org_type="pirate_crew", captain_name="Edward Newgate", status="disbanded", description="The crew of the 'Strongest Man in the World', who treated their captain as a father."),
    dict(slug="red-hair", name="Red Hair Pirates", name_jp="赤髪海賊団", org_type="pirate_crew", captain_name="Shanks", status="active", description="Shanks's Yonko crew. Shanks gave Luffy his straw hat."),
    dict(slug="big-mom", name="Big Mom Pirates", name_jp="ビッグ・マム海賊団", org_type="pirate_crew", captain_name="Charlotte Linlin", status="active", description="The Yonko crew ruling Totto Land, made up of Big Mom's enormous family."),
    dict(slug="beasts", name="Beasts Pirates", name_jp="百獣海賊団", org_type="pirate_crew", captain_name="Kaido", status="disbanded", description="Kaido's all-Zoan-user crew that occupied Wano.", spoiler_chapter=795),
    dict(slug="blackbeard", name="Blackbeard Pirates", name_jp="黒ひげ海賊団", org_type="pirate_crew", captain_name="Marshall D. Teach", status="active", description="Blackbeard's Yonko crew, recruited largely from Impel Down's worst prisoners."),
    dict(slug="heart", name="Heart Pirates", name_jp="ハートの海賊団", org_type="pirate_crew", captain_name="Trafalgar D. Water Law", status="active", description="Law's submarine crew, allied with the Straw Hats in the Wano campaign."),
    dict(slug="cross-guild", name="Cross Guild", org_type="pirate_crew", captain_name="Buggy / Crocodile / Mihawk", status="active", description="A bounty-hunting organization that puts bounties on Marines.", spoiler_chapter=1056),
    dict(slug="donquixote", name="Donquixote Pirates", name_jp="ドンキホーテ海賊団", org_type="pirate_crew", captain_name="Donquixote Doflamingo", status="disbanded", description="Doflamingo's crew that secretly ran Dressrosa and the underworld brokerage 'Joker'."),
    dict(slug="worst-generation", name="The Worst Generation", org_type="grouping", captain_name="—", status="active", description="Eleven notorious rookie pirates (the Supernovas) who each topped 100,000,000 berries before Sabaody."),
    dict(slug="yonko", name="The Four Emperors (Yonko)", org_type="grouping", captain_name="—", status="active", description="The four most powerful pirate captains who rule the New World."),
]


# ---------------------------------------------------------------------------
# HAKI
# ---------------------------------------------------------------------------
HAKI = [
    dict(slug="observation", name="Observation Haki", name_jp="見聞色の覇気", type="observation", description="Kenbunshoku Haki — a sixth sense to perceive presence, emotion, and intent, and to dodge attacks."),
    dict(slug="observation-future", name="Future Sight (Advanced Observation)", name_jp="未来視", type="observation", is_advanced=True, description="An advanced Observation tier that briefly perceives an opponent's movements moments before they happen.", spoiler_chapter=857),
    dict(slug="armament", name="Armament Haki", name_jp="武装色の覇気", type="armament", description="Busoshoku Haki — an invisible armor that hardens the body, lets one strike Logia users, and bypasses defenses."),
    dict(slug="armament-internal", name="Internal Destruction (Ryuo)", name_jp="流桜", type="armament", is_advanced=True, description="An advanced Armament tier that sends a destructive shock through a target without touching its surface.", spoiler_chapter=933),
    dict(slug="conquerors", name="Conqueror's Haki", name_jp="覇王色の覇気", type="conquerors", description="Haoshoku Haki — the will of a king, possessed by only one in a million; can overwhelm and knock out the weak-willed."),
    dict(slug="conquerors-coating", name="Advanced Conqueror's (Coating)", name_jp="覇王色を纏う", type="conquerors", is_advanced=True, description="Coating attacks in Conqueror's Haki, striking an opponent's insides without contact.", spoiler_chapter=1010),
]


# ---------------------------------------------------------------------------
# DEVIL FRUITS  (current_user_slug patched after characters are inserted)
# ---------------------------------------------------------------------------
DEVIL_FRUITS = [
    dict(slug="gomu-gomu", name="Gomu Gomu no Mi", english_name="Human-Human Fruit, Model: Nika", type="Zoan", subtype="Mythical Zoan", is_awakened_known=True, current_user_slug="luffy",
         description="Long believed a Paramecia that turned Luffy's body to rubber. Revealed to be the Mythical Zoan Hito Hito no Mi, Model: Nika — the legendary Sun God of liberation.",
         awakening_description="Gear 5: Luffy gains cartoonish freedom over his body and surroundings, bending reality with rubber 'toon-force'.", spoiler_chapter=1044),
    dict(slug="bara-bara", name="Bara Bara no Mi", english_name="Chop-Chop Fruit", type="Paramecia", current_user_slug="buggy",
         description="Lets the user split their body into floating pieces, making them immune to cutting attacks."),
    dict(slug="mera-mera", name="Mera Mera no Mi", english_name="Flame-Flame Fruit", type="Logia", current_user_slug="sabo",
         description="Generates and transforms the user into fire. Eaten by Ace, then won by Sabo at the Dressrosa Corrida Colosseum after Ace's death."),
    dict(slug="suna-suna", name="Suna Suna no Mi", english_name="Sand-Sand Fruit", type="Logia", current_user_slug="crocodile",
         description="Turns the user into sand; can drain moisture from anything it touches."),
    dict(slug="ito-ito", name="Ito Ito no Mi", english_name="String-String Fruit", type="Paramecia", is_awakened_known=True, current_user_slug="doflamingo",
         description="Creates and controls razor-sharp strings; can puppeteer people and even slice landscapes.",
         awakening_description="Doflamingo turns the surrounding city itself into strings."),
    dict(slug="ope-ope", name="Ope Ope no Mi", english_name="Op-Op Fruit", type="Paramecia", current_user_slug="law",
         description="Creates a 'Room' in which the user can manipulate anything. Called the 'ultimate' fruit for its Perennial Youth Surgery."),
    dict(slug="gura-gura", name="Gura Gura no Mi", english_name="Tremor-Tremor Fruit", type="Paramecia", current_user_slug="blackbeard",
         description="Generates earthquakes and shockwaves; said to be able to destroy the world. Whitebeard's fruit, taken by Blackbeard at his death.", spoiler_chapter=576),
    dict(slug="yami-yami", name="Yami Yami no Mi", english_name="Dark-Dark Fruit", type="Logia", current_user_slug="blackbeard",
         description="Controls darkness and gravity; uniquely can nullify other Devil Fruit powers on contact.", spoiler_chapter=441),
    dict(slug="soru-soru", name="Soru Soru no Mi", english_name="Soul-Soul Fruit", type="Paramecia", current_user_slug="big-mom",
         description="Manipulates souls, putting lifespan into objects to create living 'Homies'.", spoiler_chapter=845),
    dict(slug="uo-uo", name="Uo Uo no Mi, Model: Seiryu", english_name="Fish-Fish Fruit, Azure Dragon", type="Zoan", subtype="Mythical Zoan", current_user_slug="kaido",
         description="Transforms Kaido into a colossal Azure Dragon able to fly and conjure flame, wind, and lightning.", spoiler_chapter=999),
    dict(slug="hie-hie", name="Hie Hie no Mi", english_name="Ice-Ice Fruit", type="Logia", current_user_slug="kuzan",
         description="Turns the user into ice; can freeze the sea itself."),
    dict(slug="magu-magu", name="Magu Magu no Mi", english_name="Magma-Magma Fruit", type="Logia", current_user_slug="sakazuki",
         description="Turns the user into magma; one of the most destructive Logia, superior to fire."),
    dict(slug="pika-pika", name="Pika Pika no Mi", english_name="Glint-Glint Fruit", type="Logia", current_user_slug="kizaru",
         description="Turns the user into light, allowing movement and attacks at the speed of light."),
    dict(slug="hana-hana", name="Hana Hana no Mi", english_name="Flower-Flower Fruit", type="Paramecia", is_awakened_known=True, current_user_slug="robin",
         description="Lets the user sprout copies of their body parts on any surface. Awakened to sprout giant limbs ('Demonio Fleur')."),
    dict(slug="yomi-yomi", name="Yomi Yomi no Mi", english_name="Revive-Revive Fruit", type="Paramecia", current_user_slug="brook",
         description="Returned Brook's soul to his body after death, granting a second life and soul-based powers."),
    dict(slug="hito-hito", name="Hito Hito no Mi", english_name="Human-Human Fruit", type="Zoan", current_user_slug="chopper",
         description="Gave the reindeer Chopper human intelligence and form; he uses Rumble Balls to access seven transformations."),
    dict(slug="tori-tori-phoenix", name="Tori Tori no Mi, Model: Phoenix", english_name="Bird-Bird Fruit, Phoenix", type="Zoan", subtype="Mythical Zoan", current_user_slug="marco",
         description="Transforms Marco into a phoenix whose blue 'flames of restoration' heal his wounds."),
    dict(slug="mochi-mochi", name="Mochi Mochi no Mi", english_name="Mochi-Mochi Fruit", type="Paramecia", subtype="Special Paramecia", is_awakened_known=True, current_user_slug="katakuri",
         description="A 'special' Paramecia that lets the user create and become sticky mochi.", spoiler_chapter=845),
    dict(slug="goro-goro", name="Goro Goro no Mi", english_name="Rumble-Rumble Fruit", type="Logia", current_user_slug="enel",
         description="Turns the user into lightning; once considered nearly invincible."),
    dict(slug="gasu-gasu", name="Gasu Gasu no Mi", english_name="Gas-Gas Fruit", type="Logia", current_user_slug="caesar",
         description="Lets the user become and control gas, including poison."),
    dict(slug="ushi-ushi-giraffe", name="Ushi Ushi no Mi, Model: Giraffe", type="Zoan", current_user_slug="kaku",
         description="Transforms the CP9 assassin Kaku into a giraffe — to his own dismay."),
    dict(slug="neko-neko-leopard", name="Neko Neko no Mi, Model: Leopard", type="Zoan", current_user_slug="lucci",
         description="Transforms Rob Lucci into a powerful leopard hybrid."),
    dict(slug="suke-suke", name="Suke Suke no Mi", english_name="Clear-Clear Fruit", type="Paramecia", current_user_slug="absalom",
         description="Renders the user and what they touch invisible."),
    dict(slug="bane-bane", name="Bane Bane no Mi", english_name="Spring-Spring Fruit", type="Paramecia", current_user_slug="bellamy",
         description="Turns the user's legs into springs for high-speed bouncing attacks."),
    dict(slug="nikyu-nikyu", name="Nikyu Nikyu no Mi", english_name="Paw-Paw Fruit", type="Paramecia", current_user_slug="kuma",
         description="Paw-pads on the hands repel anything — air, pain, even people — across vast distances."),
    dict(slug="mero-mero", name="Mero Mero no Mi", english_name="Love-Love Fruit", type="Paramecia", current_user_slug="hancock",
         description="Turns those who feel desire toward the user into stone."),
    dict(slug="doku-doku", name="Doku Doku no Mi", english_name="Venom-Venom Fruit", type="Paramecia", current_user_slug="magellan",
         description="Generates and controls deadly poisons."),
    dict(slug="zushi-zushi", name="Zushi Zushi no Mi", english_name="Press-Press Fruit", type="Paramecia", current_user_slug="fujitora",
         description="Manipulates gravity; Admiral Fujitora can even pull meteors from the sky."),
]


# ---------------------------------------------------------------------------
# CHARACTERS  (devil_fruit_slug / origin/crew patched after insert)
# ---------------------------------------------------------------------------
C = "confirmed"
CHARACTERS = [
    # --- Straw Hat Pirates ---
    dict(slug="luffy", name="Monkey D. Luffy", name_jp="モンキー・D・ルフィ", epithet="Straw Hat", race="human", origin="foosha", crew="straw-hat", role="Captain",
         status="alive", age="19", height_cm=174, birthday="May 5", blood_type="F", gender="Male", occupation="Pirate Captain",
         devil_fruit="gomu-gomu", favorite_food="Meat", dream="To become the King of the Pirates",
         first_appearance_chapter=1, first_appearance_episode=1,
         description="The straw-hat-wearing captain of the Straw Hat Pirates and a member of the Worst Generation. Carefree, fearless, and fiercely loyal, he carries Shanks's hat as a promise. Revealed to bear the Mythical Zoan of the Sun God Nika, he is now one of the Four Emperors."),
    dict(slug="zoro", name="Roronoa Zoro", name_jp="ロロノア・ゾロ", epithet="Pirate Hunter", race="human", origin="shells-town", crew="straw-hat", role="Combatant / Swordsman",
         status="alive", age="21", height_cm=181, birthday="November 11", blood_type="XF", gender="Male", occupation="Pirate / Swordsman",
         favorite_food="White rice, sea king meat, ale", dream="To become the World's Greatest Swordsman",
         first_appearance_chapter=3, first_appearance_episode=1,
         description="The Straw Hats' first mate in all but title and a master of the Three-Sword Style (Santoryu). He vowed to Kuina to become the greatest swordsman in the world and never lets the crew down."),
    dict(slug="nami", name="Nami", name_jp="ナミ", epithet="Cat Burglar", race="human", origin="conomi", crew="straw-hat", role="Navigator",
         status="alive", age="20", height_cm=170, birthday="July 3", blood_type="X", gender="Female", occupation="Navigator / Cartographer",
         favorite_food="Tangerines (mikan)", dream="To draw a complete map of the world",
         first_appearance_chapter=8, first_appearance_episode=1,
         description="The crew's brilliant navigator and a master thief. Freed from Arlong by Luffy, she wields the weather-controlling Clima-Tact and dreams of mapping the entire world."),
    dict(slug="usopp", name="Usopp", name_jp="ウソップ", epithet="God Usopp / Sogeking", race="human", origin="syrup", crew="straw-hat", role="Sniper",
         status="alive", age="19", height_cm=176, birthday="April 1", blood_type="S", gender="Male", occupation="Sniper",
         favorite_food="Pike, fried fish", dream="To become a brave warrior of the sea",
         first_appearance_chapter=23, first_appearance_episode=9,
         description="The crew's cowardly-but-courageous sniper and tall-tale teller. Fights with the Kuro Kabuto slingshot and Pop Greens, and once adopted the masked alter ego 'Sogeking'."),
    dict(slug="sanji", name="Vinsmoke Sanji", name_jp="ヴィンスモーク・サンジ", epithet="Black Leg", race="human", origin="baratie", crew="straw-hat", role="Cook",
         status="alive", age="21", height_cm=180, birthday="March 2", blood_type="S", gender="Male", occupation="Cook",
         favorite_food="Spicy seafood pasta; anything for a lady", dream="To find the All Blue",
         first_appearance_chapter=43, first_appearance_episode=20,
         description="The chivalrous cook who fights only with his legs to protect his hands. Born to the Germa 66 Vinsmoke family, he rejected that life for the kitchen and the sea."),
    dict(slug="chopper", name="Tony Tony Chopper", name_jp="トニートニー・チョッパー", epithet="Cotton Candy Lover", race="human", origin="drum", crew="straw-hat", role="Doctor",
         status="alive", age="17", height_cm=90, birthday="December 24", blood_type="X", gender="Male", occupation="Doctor",
         devil_fruit="hito-hito", favorite_food="Cotton candy, chestnuts", dream="To become a doctor who can cure any disease",
         first_appearance_chapter=134, first_appearance_episode=81,
         description="A blue-nosed reindeer who ate the Human-Human Fruit and was raised by Dr. Hiriluk and Dr. Kureha. The crew's gifted doctor, he transforms with Rumble Balls."),
    dict(slug="robin", name="Nico Robin", name_jp="ニコ・ロビン", epithet="Devil Child / Demon Child", race="human", origin="enies-lobby", crew="straw-hat", role="Archaeologist",
         status="alive", age="30", height_cm=188, birthday="February 6", blood_type="S", gender="Female", occupation="Archaeologist",
         devil_fruit="hana-hana", favorite_food="Sandwiches, cocktails", dream="To find the Rio Poneglyph and learn the True History",
         first_appearance_chapter=114, first_appearance_episode=67,
         description="The sole survivor of Ohara and the only living person who can read the Poneglyphs. Hunted since age eight, she found a home with the Straw Hats after declaring at Enies Lobby, 'I want to live!'"),
    dict(slug="franky", name="Franky", name_jp="フランキー", epithet="Iron Man / Cyborg", race="human", origin="water-7", crew="straw-hat", role="Shipwright",
         status="alive", age="36", height_cm=240, birthday="March 9", blood_type="XF", gender="Male", occupation="Shipwright",
         favorite_food="Cola, hamburgers", dream="To build a dream ship and sail it to the end of the world",
         first_appearance_chapter=329, first_appearance_episode=233,
         description="A cyborg shipwright powered by cola who built the Thousand Sunny from the legendary Adam Wood. Student of Tom, who also built Roger's ship."),
    dict(slug="brook", name="Brook", name_jp="ブルック", epithet="Soul King / Humming Brook", race="human", origin=None, crew="straw-hat", role="Musician",
         status="alive", age="90", height_cm=277, birthday="April 3", blood_type="XX", gender="Male", occupation="Musician / Swordsman",
         devil_fruit="yomi-yomi", favorite_food="Tea, ramen; milk for his bones", dream="To reunite with the whale Laboon",
         first_appearance_chapter=442, first_appearance_episode=337,
         description="A living skeleton revived by the Revive-Revive Fruit. Once of the Rumbar Pirates, he promised to return to the whale Laboon and now performs worldwide as the rock star 'Soul King'."),
    dict(slug="jinbe", name="Jinbe", name_jp="ジンベエ", epithet="Knight of the Sea / First Son of the Sea", race="fish-man", origin="fish-man-island", crew="straw-hat", role="Helmsman",
         status="alive", age="46", height_cm=301, birthday="April 2", blood_type="F", gender="Male", occupation="Helmsman",
         favorite_food="Sake", dream="To see fish-men and humans coexist",
         first_appearance_chapter=528, first_appearance_episode=430,
         description="A whale shark fish-man, master of Fish-Man Karate, and a former Warlord. After leaving Big Mom's crew he became the Straw Hats' helmsman."),

    # --- Yonko & emperors ---
    dict(slug="shanks", name="Shanks", name_jp="シャンクス", epithet="Red-Haired Shanks", race="human", origin=None, crew="red-hair", role="Captain (Yonko)",
         status="alive", age="39", height_cm=199, birthday="March 9", blood_type="X", gender="Male", occupation="Yonko",
         favorite_food="—", dream="—",
         first_appearance_chapter=1, first_appearance_episode=4,
         description="A former Roger Pirate and one of the Four Emperors. He gave Luffy his straw hat and lost an arm saving him. Wields immense Conqueror's Haki."),
    dict(slug="whitebeard", name="Edward Newgate", name_jp="エドワード・ニューゲート", epithet="Whitebeard", race="human", origin=None, crew="whitebeard", role="Captain (Yonko)",
         status="deceased", age="72", height_cm=666, birthday="April 6", blood_type="F", gender="Male", occupation="Yonko",
         devil_fruit="gura-gura", favorite_food="—", dream="To have a family",
         first_appearance_chapter=234, first_appearance_episode=151, spoiler_chapter=234,
         description="Once called the 'Strongest Man in the World' and the closest to One Piece. He treated his crew as sons and died at Marineford declaring that the One Piece is real.", spoiler_episode=151),
    dict(slug="kaido", name="Kaido", name_jp="カイドウ", epithet="Kaido of the Beasts / King of the Beasts", race="human", origin=None, crew="beasts", role="Captain (Yonko)",
         status="alive", age="59", height_cm=710, birthday="May 1", blood_type="F", gender="Male", occupation="Yonko",
         devil_fruit="uo-uo", favorite_food="—", dream="—",
         first_appearance_chapter=795, first_appearance_episode=739, spoiler_chapter=795,
         description="Called the 'Strongest Creature in the World'. A Yonko who occupied Wano, defeated atop Onigashima by Luffy. Reputedly unable to die.", spoiler_episode=739),
    dict(slug="big-mom", name="Charlotte Linlin", name_jp="シャーロット・リンリン", epithet="Big Mom", race="human", origin=None, crew="big-mom", role="Captain (Yonko)",
         status="alive", age="68", height_cm=880, birthday="February 15", blood_type="S", gender="Female", occupation="Yonko",
         devil_fruit="soru-soru", favorite_food="Sweets, croquembouche", dream="A world where all races live together as equals",
         first_appearance_chapter=651, first_appearance_episode=571, spoiler_chapter=651,
         description="The matriarch of the enormous Charlotte family and ruler of Totto Land. Suffers violent eating disorders and commands the soul-powered homies Zeus and Prometheus."),
    dict(slug="blackbeard", name="Marshall D. Teach", name_jp="マーシャル・D・ティーチ", epithet="Blackbeard", race="human", origin=None, crew="blackbeard", role="Captain (Yonko)",
         status="alive", age="40", height_cm=344, birthday="August 3", blood_type="—", gender="Male", occupation="Yonko",
         devil_fruit="yami-yami", favorite_food="Cherry pie", dream="—",
         first_appearance_chapter=223, first_appearance_episode=146,
         description="The only known person to wield two Devil Fruits. He murdered Thatch for the Yami Yami no Mi, turned in Ace, and seized Whitebeard's Gura Gura no Mi at Marineford to rise as a Yonko."),

    # --- Roger era & legends ---
    dict(slug="roger", name="Gol D. Roger", name_jp="ゴール・D・ロジャー", epithet="The Pirate King", race="human", origin="loguetown", crew="roger-pirates", role="Captain",
         status="deceased", age="53", height_cm=274, birthday="December 31", blood_type="S", gender="Male", occupation="Pirate King",
         favorite_food="—", dream="—",
         first_appearance_chapter=1, first_appearance_episode=1,
         description="The only man to conquer the Grand Line and reach Laugh Tale. His final words at his execution launched the Great Pirate Era. Father of Ace."),
    dict(slug="rayleigh", name="Silvers Rayleigh", name_jp="シルバーズ・レイリー", epithet="Dark King", race="human", origin=None, crew="roger-pirates", role="First Mate",
         status="alive", age="78", height_cm=188, birthday="May 13", blood_type="F", gender="Male", occupation="Coating engineer",
         favorite_food="—", dream="—",
         first_appearance_chapter=0, first_appearance_episode=0,
         description="The 'Dark King', right hand of Gol D. Roger. He trained Luffy in Haki on Rusukaina for two years."),
    dict(slug="ace", name="Portgas D. Ace", name_jp="ポートガス・D・エース", epithet="Fire Fist", race="human", origin=None, crew="whitebeard", role="2nd Division Commander",
         status="deceased", age="20", height_cm=185, birthday="January 1", blood_type="S", gender="Male", occupation="Pirate",
         devil_fruit="mera-mera", favorite_food="—", dream="To make Whitebeard the Pirate King",
         first_appearance_chapter=154, first_appearance_episode=91, spoiler_chapter=550,
         description="Luffy's sworn brother and son of Gol D. Roger. Commander of Whitebeard's 2nd Division, he died at Marineford shielding Luffy.", spoiler_episode=483),
    dict(slug="sabo", name="Sabo", name_jp="サボ", epithet="Flame Emperor", race="human", origin="loguetown", crew="revolutionary-army", role="Chief of Staff",
         status="alive", age="22", height_cm=187, birthday="March 20", blood_type="S", gender="Male", occupation="Revolutionary",
         devil_fruit="mera-mera", favorite_food="—", dream="To write the truth of the world in a book",
         first_appearance_chapter=583, first_appearance_episode=494, spoiler_chapter=731,
         description="Luffy and Ace's sworn brother, presumed dead in childhood. He is now the No. 2 of the Revolutionary Army and inherited Ace's Mera Mera no Mi."),

    # --- Marines & Government ---
    dict(slug="garp", name="Monkey D. Garp", name_jp="モンキー・D・ガープ", epithet="Garp the Fist / Hero of the Marines", race="human", origin=None, crew="marines", role="Vice Admiral",
         status="alive", age="78", height_cm=287, birthday="May 2", blood_type="F", gender="Male", occupation="Marine Vice Admiral",
         favorite_food="Rice crackers", dream="—",
         first_appearance_chapter=92, first_appearance_episode=68,
         description="Luffy's grandfather and a legendary Marine who repeatedly cornered Roger. Refused promotion to Admiral to stay on the front lines."),
    dict(slug="sengoku", name="Sengoku", name_jp="センゴク", epithet="Sengoku the Buddha", race="human", origin=None, crew="marines", role="Former Fleet Admiral",
         status="alive", age="79", height_cm=275, birthday="May 9", blood_type="X", gender="Male", occupation="Marine (retired)",
         favorite_food="—", dream="—",
         first_appearance_chapter=233, first_appearance_episode=151,
         description="The Fleet Admiral during the Summit War. Ate a Mythical Zoan that lets him become a giant Buddha."),
    dict(slug="sakazuki", name="Sakazuki", name_jp="サカズキ", epithet="Akainu", race="human", origin=None, crew="marines", role="Fleet Admiral",
         status="alive", age="55", height_cm=306, birthday="August 16", blood_type="F", gender="Male", occupation="Fleet Admiral",
         devil_fruit="magu-magu", favorite_food="—", dream="—",
         first_appearance_chapter=234, first_appearance_episode=152,
         description="The current Fleet Admiral and a zealot of 'Absolute Justice'. His magma powers killed Ace at Marineford."),
    dict(slug="kuzan", name="Kuzan", name_jp="クザン", epithet="Aokiji", race="human", origin=None, crew="blackbeard", role="Former Admiral",
         status="alive", age="53", height_cm=298, birthday="September 21", blood_type="S", gender="Male", occupation="Former Admiral",
         devil_fruit="hie-hie", favorite_food="—", dream="—",
         first_appearance_chapter=303, first_appearance_episode=225,
         description="The laid-back former Admiral 'Aokiji'. After losing the Fleet Admiral duel to Sakazuki he left the Marines and now moves with Blackbeard's crew.", spoiler_chapter=0),
    dict(slug="kizaru", name="Borsalino", name_jp="ボルサリーノ", epithet="Kizaru", race="human", origin=None, crew="marines", role="Admiral",
         status="alive", age="58", height_cm=302, birthday="November 23", blood_type="X", gender="Male", occupation="Admiral",
         devil_fruit="pika-pika", favorite_food="—", dream="—",
         first_appearance_chapter=506, first_appearance_episode=399,
         description="The light-powered Admiral 'Kizaru', whose lazy drawl belies attacks at light speed."),
    dict(slug="fujitora", name="Issho", name_jp="イッショウ", epithet="Fujitora", race="human", origin=None, crew="marines", role="Admiral",
         status="alive", age="—", height_cm=295, birthday="August 10", blood_type="X", gender="Male", occupation="Admiral",
         devil_fruit="zushi-zushi", favorite_food="—", dream="—",
         first_appearance_chapter=700, first_appearance_episode=629, spoiler_chapter=700,
         description="A blind Admiral who blinded himself rather than look upon the world's evil; controls gravity and champions abolishing the Warlord system."),
    dict(slug="koby", name="Koby", name_jp="コビー", epithet="—", race="human", origin=None, crew="marines", role="Captain",
         status="alive", age="18", height_cm=170, birthday="May 13", blood_type="X", gender="Male", occupation="Marine",
         favorite_food="—", dream="To become an Admiral",
         first_appearance_chapter=2, first_appearance_episode=1,
         description="Once a timid chore-boy of the Alvida Pirates, Koby grew into a determined Marine officer and a member of the elite SWORD unit."),
    dict(slug="smoker", name="Smoker", name_jp="スモーカー", epithet="White Hunter", race="human", origin=None, crew="marines", role="Vice Admiral",
         status="alive", age="36", height_cm=209, birthday="March 14", blood_type="F", gender="Male", occupation="Marine Vice Admiral",
         favorite_food="—", dream="—",
         first_appearance_chapter=96, first_appearance_episode=48,
         description="A cigar-chewing Marine with the Moku Moku no Mi (smoke), who has pursued Luffy since Loguetown."),

    # --- Warlords & antagonists ---
    dict(slug="buggy", name="Buggy", name_jp="バギー", epithet="Buggy the Clown / Buggy the Star Clown", race="human", origin=None, crew="cross-guild", role="Captain (Yonko-tier)",
         status="alive", age="39", height_cm=192, birthday="August 8", blood_type="X", gender="Male", occupation="Cross Guild figurehead",
         devil_fruit="bara-bara", favorite_food="—", dream="—",
         first_appearance_chapter=9, first_appearance_episode=4,
         description="A former Roger Pirate apprentice (alongside Shanks) and comedic schemer who, through sheer luck and reputation, rose to lead Cross Guild and be named among the Emperors."),
    dict(slug="crocodile", name="Crocodile", name_jp="クロコダイル", epithet="Sir Crocodile / Mr. 0", race="human", origin=None, crew="cross-guild", role="Executive",
         status="alive", age="46", height_cm=253, birthday="September 5", blood_type="S", gender="Male", occupation="Cross Guild executive",
         devil_fruit="suna-suna", favorite_food="—", dream="—",
         first_appearance_chapter=126, first_appearance_episode=78,
         description="A former Warlord who ran Baroque Works to seize Alabasta. After Impel Down he co-founded Cross Guild with Mihawk and Buggy."),
    dict(slug="doflamingo", name="Donquixote Doflamingo", name_jp="ドンキホーテ・ドフラミンゴ", epithet="Heavenly Demon / Joker", race="human", origin=None, crew="donquixote", role="Captain",
         status="alive", age="41", height_cm=305, birthday="October 23", blood_type="F", gender="Male", occupation="Former Warlord / Broker",
         devil_fruit="ito-ito", favorite_food="—", dream="—",
         first_appearance_chapter=233, first_appearance_episode=151,
         description="A fallen Celestial Dragon who ruled Dressrosa and brokered the underworld as 'Joker', dealing SMILE fruits to Kaido. Defeated by Luffy and imprisoned in Impel Down."),
    dict(slug="mihawk", name="Dracule Mihawk", name_jp="ジュラキュール・ミホーク", epithet="Hawk Eyes", race="human", origin=None, crew="cross-guild", role="Executive",
         status="alive", age="43", height_cm=198, birthday="March 9", blood_type="S", gender="Male", occupation="World's Greatest Swordsman",
         favorite_food="—", dream="—",
         first_appearance_chapter=50, first_appearance_episode=24,
         description="The 'World's Greatest Swordsman' and a former Warlord, wielding the black blade Yoru. Zoro's ultimate goal — and, for two years, his teacher."),
    dict(slug="hancock", name="Boa Hancock", name_jp="ボア・ハンコック", epithet="Pirate Empress / Snake Princess", race="human", origin="amazon-lily", crew=None, role="Empress",
         status="alive", age="31", height_cm=191, birthday="September 2", blood_type="S", gender="Female", occupation="Kuja Empress / Former Warlord",
         devil_fruit="mero-mero", favorite_food="—", dream="—",
         first_appearance_chapter=516, first_appearance_episode=410, spoiler_chapter=516,
         description="Empress of Amazon Lily and a former Warlord, considered the most beautiful woman in the world. She fell in love with Luffy after he protected her tribe's secret."),
    dict(slug="kuma", name="Bartholomew Kuma", name_jp="バーソロミュー・くま", epithet="The Tyrant", race="buccaneer", origin=None, crew="revolutionary-army", role="Former Warlord",
         status="alive", age="47", height_cm=689, birthday="February 9", blood_type="S", gender="Male", occupation="Former Warlord / Revolutionary",
         devil_fruit="nikyu-nikyu", favorite_food="—", dream="—",
         first_appearance_chapter=234, first_appearance_episode=151, spoiler_chapter=234,
         description="A Revolutionary turned Warlord, gradually converted by Vegapunk into the obedient Pacifista prototype 'PX-0'. He scattered the Straw Hats across the world to save them. His Buccaneer heritage ties to Bonney."),
    dict(slug="law", name="Trafalgar D. Water Law", name_jp="トラファルガー・D・ワーテル・ロー", epithet="Surgeon of Death", race="human", origin=None, crew="heart", role="Captain",
         status="alive", age="26", height_cm=191, birthday="October 6", blood_type="F", gender="Male", occupation="Pirate Captain / Doctor",
         devil_fruit="ope-ope", favorite_food="Onigiri, grilled fish", dream="—",
         first_appearance_chapter=498, first_appearance_episode=392,
         description="Captain of the Heart Pirates, a Worst Generation rookie, and a skilled surgeon. His alliance with Luffy toppled Doflamingo and, in Wano, Kaido and Big Mom."),
    dict(slug="kid", name="Eustass Kid", name_jp="ユースタス・キッド", epithet="Captain Kid", race="human", origin=None, crew=None, role="Captain",
         status="alive", age="23", height_cm=205, birthday="January 10", blood_type="X", gender="Male", occupation="Pirate Captain",
         favorite_food="—", dream="—",
         first_appearance_chapter=498, first_appearance_episode=392,
         description="A brutal Worst Generation captain with magnetic powers. His bounty rose in lockstep with Luffy's until his defeat by Shanks."),
    dict(slug="marco", name="Marco", name_jp="マルコ", epithet="Marco the Phoenix", race="human", origin=None, crew="whitebeard", role="1st Division Commander",
         status="alive", age="45", height_cm=203, birthday="October 5", blood_type="F", gender="Male", occupation="Pirate / Doctor",
         devil_fruit="tori-tori-phoenix", favorite_food="—", dream="—",
         first_appearance_chapter=234, first_appearance_episode=151,
         description="Whitebeard's loyal 1st Division Commander, a phoenix whose blue flames heal. He fought at Marineford and again at Onigashima against the Beasts Pirates."),
    dict(slug="katakuri", name="Charlotte Katakuri", name_jp="シャーロット・カタクリ", epithet="—", race="human", origin="whole-cake", crew="big-mom", role="Sweet Commander",
         status="alive", age="48", height_cm=509, birthday="October 5", blood_type="F", gender="Male", occupation="Pirate",
         devil_fruit="mochi-mochi", favorite_food="Donuts", dream="—",
         first_appearance_chapter=834, first_appearance_episode=798, spoiler_chapter=834,
         description="Big Mom's strongest 'Sweet Commander' and her right hand, wielding advanced Observation Haki (Future Sight). His duel with Luffy was a turning point in Whole Cake Island."),
    dict(slug="enel", name="Enel", name_jp="エネル", epithet="God", race="skypiean", origin="skypiea", crew=None, role="Antagonist",
         status="alive", age="—", height_cm=266, birthday="May 25", blood_type="X", gender="Male", occupation="Self-proclaimed 'God'",
         devil_fruit="goro-goro", favorite_food="—", dream="To reach the 'Fairy Vearth' (the Moon)",
         first_appearance_chapter=265, first_appearance_episode=174, spoiler_chapter=265,
         description="The tyrannical lightning 'God' of Skypiea. After his defeat by Luffy he departed for the Moon, where his cover story uncovered ancient lore."),
    dict(slug="dragon", name="Monkey D. Dragon", name_jp="モンキー・D・ドラゴン", epithet="The World's Worst Criminal", race="human", origin=None, crew="revolutionary-army", role="Supreme Commander",
         status="alive", age="55", height_cm=256, birthday="October 5", blood_type="F", gender="Male", occupation="Revolutionary leader",
         favorite_food="—", dream="To overthrow the World Government",
         first_appearance_chapter=100, first_appearance_episode=53,
         description="Luffy's father and Garp's son — the most wanted man in the world and leader of the Revolutionary Army, which fights the Celestial Dragons."),
    dict(slug="vivi", name="Nefertari Vivi", name_jp="ネフェルタリ・ビビ", epithet="Princess of Alabasta", race="human", origin="alabasta", crew=None, role="Princess",
         status="alive", age="18", height_cm=168, birthday="February 2", blood_type="F", gender="Female", occupation="Princess",
         favorite_food="—", dream="—",
         first_appearance_chapter=103, first_appearance_episode=63,
         description="Princess of Alabasta who infiltrated Baroque Works as 'Miss Wednesday' and briefly sailed with the Straw Hats as an honorary member."),
    dict(slug="lucci", name="Rob Lucci", name_jp="ロブ・ルッチ", epithet="—", race="human", origin=None, crew="cipher-pol", role="Agent",
         status="alive", age="32", height_cm=205, birthday="June 2", blood_type="S", gender="Male", occupation="CP0 Agent",
         devil_fruit="neko-neko-leopard", favorite_food="—", dream="—",
         first_appearance_chapter=349, first_appearance_episode=247,
         description="The ruthless CP9 (now CP0) assassin who fought Luffy at Enies Lobby. A devotee of 'Dark Justice'."),
    dict(slug="caesar", name="Caesar Clown", name_jp="シーザー・クラウン", epithet="Master / Gastino", race="human", origin=None, crew=None, role="Scientist",
         status="alive", age="—", height_cm=305, birthday="—", blood_type="—", gender="Male", occupation="Mad scientist",
         devil_fruit="gasu-gasu", favorite_food="—", dream="—",
         first_appearance_chapter=658, first_appearance_episode=581, spoiler_chapter=658,
         description="A former colleague of Vegapunk and weapons-of-mass-destruction researcher, captured by the Straw Hat–Law alliance at Punk Hazard."),
]


# ---------------------------------------------------------------------------
# SWORDS (Meito)
# ---------------------------------------------------------------------------
SWORDS = [
    dict(slug="wado-ichimonji", name="Wado Ichimonji", name_jp="和道一文字", grade="Saijo_O_Wazamono", owner_slug="zoro", description="One of the 21 Great Grade... in fact one of the 12 Supreme Grade meito. Kuina's family blade, carried by Zoro in her memory."),
    dict(slug="enma", name="Enma", name_jp="閻魔", grade="Saijo_O_Wazamono", owner_slug="zoro", description="A Supreme Grade blade once wielded by Kozuki Oden, able to cut Kaido. Given to Zoro by Hiyori in Wano.", spoiler_chapter=954),
    dict(slug="sandai-kitetsu", name="Sandai Kitetsu", name_jp="三代鬼徹", grade="Ryo_Wazamono", owner_slug="zoro", is_cursed=True, description="A cursed Skillful Grade blade said to doom its wielder. Zoro accepted it by betting his own luck against the curse."),
    dict(slug="shusui", name="Shusui", name_jp="秋水", grade="O_Wazamono", owner_slug=None, description="A black blade and national treasure of Wano, once wielded by the legendary Ryuma. Zoro carried it until returning it to Wano.", spoiler_chapter=954),
    dict(slug="yoru", name="Yoru", name_jp="夜", grade="Saijo_O_Wazamono", owner_slug="mihawk", description="A Supreme Grade black blade wielded by the World's Greatest Swordsman, Dracule Mihawk."),
    dict(slug="ame-no-habakiri", name="Ame no Habakiri", name_jp="天羽々斬", grade="O_Wazamono", owner_slug=None, description="Kozuki Oden's other blade, a Great Grade meito turned black through Haki, inherited by his son Momonosuke's protector Kin'emon's circle.", spoiler_chapter=960),
    dict(slug="nidai-kitetsu", name="Nidai Kitetsu", name_jp="二代鬼徹", grade="O_Wazamono", owner_slug=None, is_cursed=True, description="A cursed Great Grade blade of the Kitetsu line, wielded in Wano by Tenguyama Hitetsu.", spoiler_chapter=935),
    dict(slug="murakumogiri", name="Murakumogiri", name_jp="叢雲切", grade="Saijo_O_Wazamono", owner_slug="whitebeard", description="Whitebeard's bisento, one of the 12 Supreme Grade meito."),
    dict(slug="gryphon", name="Gryphon", name_jp="グリフォン", grade="unranked", owner_slug="shanks", description="Shanks's signature saber."),
    dict(slug="kikoku", name="Kikoku", name_jp="鬼哭", grade="O_Wazamono", owner_slug="law", description="Law's cursed nodachi, which he channels his Ope Ope no Mi 'Room' through."),
]


# ---------------------------------------------------------------------------
# BOUNTIES  (history rows; effective_chapter doubles as the spoiler gate)
# ---------------------------------------------------------------------------
# (character_slug, amount, effective_chapter, note, is_current, is_frozen)
BOUNTIES = [
    ("luffy", 30_000_000, 96, "First bounty, after defeating Arlong", False, False),
    ("luffy", 100_000_000, 435, "After Enies Lobby", False, False),
    ("luffy", 300_000_000, 581, "After the Marineford War era", False, False),
    ("luffy", 400_000_000, 598, "Rookie of the New World", False, False),
    ("luffy", 500_000_000, 801, "After Dressrosa", False, False),
    ("luffy", 1_500_000_000, 903, "After Whole Cake Island; 'Fifth Emperor'", False, False),
    ("luffy", 3_000_000_000, 1053, "After Wano; named one of the Four Emperors", True, False),
    ("zoro", 60_000_000, 435, "First bounty, after Enies Lobby", False, False),
    ("zoro", 120_000_000, 598, "After the timeskip", False, False),
    ("zoro", 320_000_000, 801, "After Dressrosa", False, False),
    ("zoro", 1_111_000_000, 1053, "After Wano (King of Hell)", True, False),
    ("sanji", 77_000_000, 435, "First bounty, 'Only alive'", False, False),
    ("sanji", 177_000_000, 598, "After the timeskip", False, False),
    ("sanji", 330_000_000, 903, "After Whole Cake Island", False, False),
    ("sanji", 1_032_000_000, 1053, "After Wano", True, False),
    ("nami", 366_000_000, 1053, "After Wano", True, False),
    ("robin", 930_000_000, 1053, "After Wano", True, False),
    ("usopp", 500_000_000, 1053, "After Wano (God Usopp)", True, False),
    ("franky", 394_000_000, 1053, "After Wano", True, False),
    ("brook", 383_000_000, 1053, "After Wano", True, False),
    ("jinbe", 1_100_000_000, 1053, "After Wano (former Warlord)", True, False),
    ("chopper", 1_000, 1053, "Counted as a 'pet'", True, False),
    ("shanks", 4_048_900_000, 957, "As one of the Four Emperors", True, False),
    ("kaido", 4_611_100_000, 957, "As one of the Four Emperors", True, False),
    ("big-mom", 4_388_000_000, 957, "As one of the Four Emperors", True, False),
    ("blackbeard", 3_996_000_000, 957, "As one of the Four Emperors", True, False),
    ("whitebeard", 5_046_000_000, 957, "Highest active bounty before his death", True, True),
    ("roger", 5_564_800_000, 957, "The highest bounty in history", True, True),
    ("buggy", 3_189_000_000, 1056, "As a 'Yonko' / Cross Guild figurehead", True, False),
    ("law", 3_000_000_000, 1053, "After Wano", True, False),
    ("kid", 3_000_000_000, 1053, "After Wano", True, False),
    ("ace", 550_000_000, 550, "As 2nd Division Commander", True, True),
    ("marco", 1_374_000_000, 1059, "Former 1st Division Commander", True, False),
    ("doflamingo", 340_000_000, 233, "Frozen as a Warlord", True, True),
    ("crocodile", 81_000_000, 155, "Frozen as a former Warlord", True, True),
    ("katakuri", 1_057_000_000, 896, "Big Mom's strongest Sweet Commander", True, False),
    ("hancock", 80_000_000, 516, "Frozen as a Warlord", True, True),
]


# ---------------------------------------------------------------------------
# ATTACKS / TECHNIQUES
# ---------------------------------------------------------------------------
ATTACKS = [
    dict(slug="gomu-gomu-pistol", name="Gomu Gomu no Pistol", character="luffy", style="Gomu Gomu", description="Luffy's signature stretching punch."),
    dict(slug="red-roc", name="Gomu Gomu no Red Roc", character="luffy", haki="armament-internal", style="Gear 4 / Haki", description="A blazing advanced-Armament punch that felled Kaido on the rooftop.", spoiler_chapter=1003),
    dict(slug="bajrang-gun", name="Gomu Gomu no Bajrang Gun", character="luffy", style="Gear 5", description="A planet-sized Gear 5 fist, Luffy's finishing blow against Kaido.", spoiler_chapter=1046),
    dict(slug="oni-giri", name="Santoryu: Oni Giri", character="zoro", sword="wado-ichimonji", style="Santoryu", description="A three-sword crossing slash, one of Zoro's earliest signature techniques."),
    dict(slug="king-of-hell", name="Santoryu: King of Hell (Rengoku Onigiri)", character="zoro", sword="enma", haki="armament-internal", style="Santoryu", description="An advanced-Haki Oni Giri that wounded Kaido.", spoiler_chapter=1002),
    dict(slug="diable-jambe", name="Diable Jambe", character="sanji", style="Black Leg", description="Sanji spins to superheat his leg before a flaming kick."),
    dict(slug="clutch", name="Clutch", character="robin", devil_fruit="hana-hana", style="Hana Hana", description="Robin sprouts arms to bend an opponent's spine."),
    dict(slug="soul-pocus", name="Soul Pocus", character="big-mom", devil_fruit="soru-soru", style="Soru Soru", description="Big Mom asks for one's life; the frightened give up lifespan she steals.", spoiler_chapter=845),
    dict(slug="rokuogan", name="Rokuogan", character="lucci", style="Rokushiki", description="The secret ultimate technique of the Six Powers, a devastating internal shockwave."),
    dict(slug="el-thor", name="El Thor", character="enel", devil_fruit="goro-goro", style="Goro Goro", description="A pillar of lightning called down from the sky.", spoiler_chapter=265),
]


# ---------------------------------------------------------------------------
# TIMELINE EVENTS
# ---------------------------------------------------------------------------
TIMELINE = [
    dict(slug="void-century", title="The Void Century", in_world_year=-900, order_index=1, description="A 100-year period erased from history by the World Government. A great kingdom was destroyed by an alliance of twenty kingdoms; the truth survives only on the Poneglyphs.", canon_tier="implied"),
    dict(slug="god-valley", title="The God Valley Incident", in_world_year=-38, order_index=2, description="A clash on God Valley where Roger and Garp allied to defeat the Rocks Pirates; the island then vanished from the map.", canon_tier="confirmed", spoiler_chapter=957),
    dict(slug="rogers-execution", title="Execution of Gol D. Roger", in_world_year=-24, order_index=3, island="loguetown", description="The Pirate King is executed at Loguetown; his final words launch the Great Pirate Era.", canon_tier="confirmed"),
    dict(slug="ohara", title="The Buster Call on Ohara", in_world_year=-22, order_index=4, description="The World Government annihilates the scholars of Ohara for studying the Poneglyphs. Nico Robin alone escapes.", canon_tier="confirmed", spoiler_chapter=391),
    dict(slug="luffy-sets-sail", title="Luffy Sets Sail", in_world_year=0, order_index=5, island="foosha", arc="romance-dawn", description="Monkey D. Luffy leaves Foosha Village at seventeen to find the One Piece.", canon_tier="confirmed"),
    dict(slug="marineford-war", title="The Summit War of Marineford", in_world_year=2, order_index=6, island="marineford", arc="marineford", description="The Whitebeard Pirates wage war on the Marines to save Ace. Ace and Whitebeard both die; the world's balance shifts.", canon_tier="confirmed", spoiler_chapter=550),
    dict(slug="timeskip", title="The Two-Year Timeskip", in_world_year=2, order_index=7, description="The scattered Straw Hats train apart for two years before reuniting at Sabaody.", canon_tier="confirmed", spoiler_chapter=597),
    dict(slug="wano-liberated", title="Wano Liberated", in_world_year=4, order_index=8, island="wano", arc="wano", description="Luffy, Law, and Kid defeat Kaido and Big Mom; the Straw Hats are named among the new generation of Emperors.", canon_tier="confirmed", spoiler_chapter=1053),
]


# ---------------------------------------------------------------------------
# GLOSSARY
# ---------------------------------------------------------------------------
GLOSSARY = [
    dict(slug="berry", term="Berry (Beli)", category="concept", definition="The world's primary currency, denoted by the ฿ symbol. Bounties and prices are measured in berries."),
    dict(slug="devil-fruit", term="Devil Fruit", category="power", definition="Mysterious fruits that grant superhuman powers at the cost of the ability to swim. Three types: Paramecia, Zoan, and Logia."),
    dict(slug="haki", term="Haki", category="power", definition="A latent willpower all people possess. Three types: Observation, Armament, and the rare Conqueror's."),
    dict(slug="poneglyph", term="Poneglyph", category="concept", definition="Indestructible cubes inscribed with an ancient script that records the True History. Only Nico Robin can read them.", spoiler_chapter=0),
    dict(slug="road-poneglyph", term="Road Poneglyph", category="concept", definition="Four special red Poneglyphs whose locations together triangulate the final island, Laugh Tale.", spoiler_chapter=820),
    dict(slug="void-century", term="Void Century", category="concept", definition="A 100-year span of history erased by the World Government roughly 800 years ago.", canon_tier="implied"),
    dict(slug="will-of-d", term="Will of D.", category="concept", definition="A recurring mystery surrounding people who carry the initial 'D.' in their names, called 'the natural enemies of the gods'.", canon_tier="implied"),
    dict(slug="seastone", term="Seastone (Kairoseki)", category="technology", definition="A rare stone that emits the energy of the sea, nullifying Devil Fruit powers. Used for shackles and weapons."),
    dict(slug="den-den-mushi", term="Den Den Mushi", category="technology", definition="Snails used as telephones; variants include Baby, Black (wiretap), Visual, and Golden (broadcast)."),
    dict(slug="vivre-card", term="Vivre Card", category="technology", definition="Paper made from a person's fingernail that points toward them and burns down as their life fades."),
    dict(slug="log-pose", term="Log Pose", category="technology", definition="A compass that records an island's magnetic field to navigate the Grand Line one island at a time."),
    dict(slug="yonko", term="Yonko (Four Emperors)", category="organization", definition="The four most powerful and feared pirates who reign over the New World."),
    dict(slug="shichibukai", term="Seven Warlords (Shichibukai)", category="organization", definition="Seven government-sanctioned pirates, a system abolished during the Levely.", spoiler_chapter=905),
    dict(slug="celestial-dragons", term="Celestial Dragons (World Nobles)", category="organization", definition="Descendants of the world's founding kings who live above the law in Mary Geoise."),
    dict(slug="gorosei", term="The Five Elders (Gorosei)", category="organization", definition="The five highest authorities of the World Government — though they answer to a hidden sovereign.", spoiler_chapter=908),
    dict(slug="buster-call", term="Buster Call", category="concept", definition="An order summoning five Vice Admirals and ten warships to annihilate a target completely."),
    dict(slug="grand-line", term="Grand Line", category="place", definition="The treacherous sea where the greatest adventures and dangers lie, split into Paradise and the New World."),
    dict(slug="red-line", term="Red Line", category="place", definition="A continent-spanning landmass that circles the globe, crossing the Grand Line."),
    dict(slug="calm-belt", term="Calm Belt", category="place", definition="Windless seas flanking the Grand Line, home to enormous Sea Kings."),
    dict(slug="laugh-tale", term="Laugh Tale", category="place", definition="The final island of the Grand Line, where Roger found the One Piece.", spoiler_chapter=967),
    dict(slug="haoshoku", term="Conqueror's Haki (Haoshoku)", category="power", definition="The rarest Haki, the will of a king; only one in a million is born with it."),
    dict(slug="awakening", term="Devil Fruit Awakening", category="power", definition="An advanced state where a Devil Fruit's power extends beyond the user to the environment itself.", spoiler_chapter=699),
]


# ---------------------------------------------------------------------------
# CHARACTER <-> HAKI  (slug pairs + proficiency)
# ---------------------------------------------------------------------------
CHAR_HAKI = [
    ("luffy", "observation", "advanced"), ("luffy", "observation-future", "advanced"),
    ("luffy", "armament", "advanced"), ("luffy", "armament-internal", "advanced"),
    ("luffy", "conquerors", "master"), ("luffy", "conquerors-coating", "advanced"),
    ("zoro", "observation", "advanced"), ("zoro", "armament", "advanced"),
    ("zoro", "armament-internal", "advanced"), ("zoro", "conquerors", "basic"),
    ("sanji", "observation", "advanced"), ("sanji", "armament", "advanced"),
    ("shanks", "conquerors", "master"), ("shanks", "armament", "master"), ("shanks", "observation", "master"),
    ("roger", "conquerors", "master"), ("roger", "armament", "master"), ("roger", "observation", "master"),
    ("whitebeard", "conquerors", "master"), ("whitebeard", "armament", "master"),
    ("kaido", "conquerors", "master"), ("kaido", "conquerors-coating", "advanced"), ("kaido", "armament", "master"),
    ("big-mom", "conquerors", "master"), ("big-mom", "armament", "master"), ("big-mom", "observation", "advanced"),
    ("katakuri", "observation", "master"), ("katakuri", "observation-future", "master"), ("katakuri", "armament", "advanced"),
    ("rayleigh", "conquerors", "master"), ("rayleigh", "armament", "master"), ("rayleigh", "observation", "master"),
    ("garp", "armament", "master"), ("garp", "observation", "advanced"),
    ("law", "observation", "advanced"), ("law", "armament", "advanced"),
    ("hancock", "conquerors", "advanced"), ("hancock", "observation", "advanced"), ("hancock", "armament", "advanced"),
    ("ace", "conquerors", "basic"),
    ("mihawk", "armament", "master"), ("mihawk", "observation", "master"),
]


# ---------------------------------------------------------------------------
# RELATIONSHIPS  (for the Bonds of the Sea graph)
# ---------------------------------------------------------------------------
# (from_slug, to_slug, kind, label, spoiler_chapter)
RELATIONSHIPS = [
    ("luffy", "garp", "family", "Grandfather", 0),
    ("luffy", "dragon", "family", "Father", 0),
    ("luffy", "ace", "family", "Sworn brother", 0),
    ("luffy", "sabo", "family", "Sworn brother", 731),
    ("luffy", "shanks", "mentor", "Idol / gave the hat", 0),
    ("luffy", "zoro", "crew", "Captain–first mate", 0),
    ("luffy", "nami", "crew", "Crew", 0),
    ("luffy", "sanji", "crew", "Crew", 0),
    ("luffy", "usopp", "crew", "Crew", 0),
    ("luffy", "chopper", "crew", "Crew", 0),
    ("luffy", "robin", "crew", "Crew", 0),
    ("luffy", "franky", "crew", "Crew", 0),
    ("luffy", "brook", "crew", "Crew", 0),
    ("luffy", "jinbe", "crew", "Crew", 0),
    ("luffy", "law", "ally", "Wano alliance", 0),
    ("luffy", "hancock", "ally", "Loves Luffy", 516),
    ("luffy", "kaido", "enemy", "Defeated at Onigashima", 1049),
    ("ace", "roger", "family", "Father", 550),
    ("ace", "whitebeard", "crew", "Captain (father figure)", 0),
    ("sabo", "dragon", "crew", "Revolutionary chief of staff", 731),
    ("garp", "dragon", "family", "Father–son", 0),
    ("garp", "roger", "rival", "Lifelong rival", 0),
    ("rayleigh", "roger", "crew", "First mate", 0),
    ("shanks", "roger", "crew", "Apprentice", 0),
    ("buggy", "roger", "crew", "Apprentice", 0),
    ("buggy", "shanks", "rival", "Childhood rivals", 0),
    ("blackbeard", "whitebeard", "enemy", "Murdered Thatch; stole Gura Gura", 576),
    ("doflamingo", "law", "captor", "Childhood; the Donquixote family", 766),
    ("law", "kid", "ally", "Wano alliance", 0),
    ("katakuri", "big-mom", "family", "Son / Sweet Commander", 0),
    ("zoro", "mihawk", "mentor", "Trained Zoro; ultimate goal", 0),
    ("sakazuki", "kuzan", "rival", "Fought for Fleet Admiral", 0),
    ("sakazuki", "ace", "enemy", "Killed Ace", 574),
    ("kuma", "dragon", "crew", "Revolutionary commander", 0),
]


def _get(session: Session, model, slug):
    return session.exec(select(model).where(model.slug == slug)).first()


EXPANSION_PATH = os.path.join(os.path.dirname(__file__), "expansion.json")
CONTENT_PATH = os.path.join(os.path.dirname(__file__), "content.json")
IMAGES_PATH = os.path.join(os.path.dirname(__file__), "images.json")


def _merge_content(s, char_id):
    """Merge images.json (character image URLs) + content.json (attacks +
    cover-stories). Idempotent: dedups attacks/cover-stories by slug."""
    added = {"images": 0, "attacks": 0, "cover_stories": 0}

    if os.path.exists(IMAGES_PATH):
        images = json.load(open(IMAGES_PATH, encoding="utf-8"))
        for slug, url in images.items():
            if slug in char_id and url:
                co = s.get(Character, char_id[slug])
                if co and not co.image_url:
                    co.image_url = url; s.add(co); added["images"] += 1

    if os.path.exists(CONTENT_PATH):
        content = json.load(open(CONTENT_PATH, encoding="utf-8"))
        existing_atk = {a.slug for a in s.exec(select(Attack)).all()}
        for a in content.get("attacks", []):
            cs = a.get("character_slug")
            if a["slug"] in existing_atk or cs not in char_id:
                continue
            s.add(Attack(slug=a["slug"], name=a.get("name", ""), name_jp=a.get("name_jp", ""),
                         character_id=char_id[cs], style=a.get("style", ""),
                         description=a.get("description", ""),
                         spoiler_chapter=a.get("spoiler_chapter", 0) or 0))
            existing_atk.add(a["slug"]); added["attacks"] += 1
        for c in content.get("cover_stories", []):
            if _get(s, CoverStory, c["slug"]):
                continue
            s.add(CoverStory(slug=c["slug"], title=c.get("title", ""), featured=c.get("featured", ""),
                             chapter_span=c.get("chapter_span", ""), summary=c.get("summary", ""),
                             significance=c.get("significance", ""), order_index=c.get("order_index", 0) or 0,
                             canon_tier=(c.get("canon_tier") or "confirmed"),
                             spoiler_chapter=c.get("spoiler_chapter", 0) or 0))
            added["cover_stories"] += 1

    print("  content merged:", added)


def _merge_expansion(s, race_id, island_id, crew_id, df_id, char_id, haki_id):
    """Merge workflow-generated, fact-checked data. Dedups by slug; resolves
    FKs against the maps built from the curated core (extending them as new
    entities are added so later rows can reference earlier ones)."""
    if not os.path.exists(EXPANSION_PATH):
        print("  (no expansion.json — skipping expansion merge)")
        return
    exp = json.load(open(EXPANSION_PATH, encoding="utf-8"))
    batches = exp.get("batches", [])
    world = exp.get("world", {})
    added = {"characters": 0, "devil_fruits": 0, "swords": 0, "bounties": 0,
             "relationships": 0, "islands": 0, "glossary": 0, "timeline": 0, "haki": 0}

    # 1) new Devil Fruits (defer current_user)
    df_users = {}
    for b in batches:
        for d in b.get("devil_fruits", []):
            if d["slug"] in df_id:
                continue
            obj = DevilFruit(
                slug=d["slug"], name=d.get("name", ""), name_jp=d.get("name_jp", ""),
                english_name=d.get("english_name", ""), type=d.get("type", "Paramecia"),
                subtype=d.get("subtype", ""), description=d.get("description", ""),
                awakening_description=d.get("awakening_description", ""),
                is_awakened_known=bool(d.get("is_awakened_known", False)),
                first_appearance_chapter=d.get("first_appearance_chapter", 0) or 0,
                spoiler_chapter=d.get("spoiler_chapter", 0) or 0,
            )
            s.add(obj); s.flush(); df_id[d["slug"]] = obj.id
            added["devil_fruits"] += 1
            if d.get("current_user_slug"):
                df_users[d["slug"]] = d["current_user_slug"]

    # 2) new Characters (+ crew membership)
    for b in batches:
        for c in b.get("characters", []):
            if c["slug"] in char_id:
                continue
            crew_s = c.get("crew") or None
            obj = Character(
                slug=c["slug"], name=c.get("name", ""), name_jp=c.get("name_jp", ""),
                epithet=c.get("epithet", ""),
                race_id=race_id.get(c.get("race") or ""),
                origin_island_id=island_id.get(c.get("origin") or ""),
                status=c.get("status", "alive"), age=str(c.get("age", "") or ""),
                height_cm=c.get("height_cm", 0) or 0, birthday=c.get("birthday", ""),
                blood_type=c.get("blood_type", ""), gender=c.get("gender", ""),
                occupation=c.get("occupation", ""),
                current_crew_id=crew_id.get(crew_s) if crew_s else None,
                devil_fruit_id=df_id.get(c.get("devil_fruit") or ""),
                favorite_food=c.get("favorite_food", ""), dream=c.get("dream", ""),
                first_appearance_chapter=c.get("first_appearance_chapter", 0) or 0,
                first_appearance_episode=c.get("first_appearance_episode", 0) or 0,
                description=c.get("description", ""),
                spoiler_chapter=c.get("spoiler_chapter", 0) or 0,
            )
            s.add(obj); s.flush(); char_id[c["slug"]] = obj.id
            added["characters"] += 1
            if crew_s and crew_s in crew_id:
                s.add(CharacterCrew(character_id=obj.id, crew_id=crew_id[crew_s],
                                    role=c.get("role", ""), is_current=True))

    # patch new fruit current users now that characters exist
    for df_slug, user_slug in df_users.items():
        if user_slug in char_id:
            dfo = _get(s, DevilFruit, df_slug)
            if dfo:
                dfo.current_user_id = char_id[user_slug]; s.add(dfo)

    # 3) swords
    for b in batches:
        for w in b.get("swords", []):
            if _get(s, Sword, w["slug"]):
                continue
            owner_s = w.get("owner_slug") or None
            s.add(Sword(slug=w["slug"], name=w.get("name", ""), name_jp=w.get("name_jp", ""),
                        grade=w.get("grade", "unknown"), is_cursed=bool(w.get("is_cursed", False)),
                        description=w.get("description", ""), spoiler_chapter=w.get("spoiler_chapter", 0) or 0,
                        owner_id=char_id.get(owner_s) if owner_s else None))
            added["swords"] += 1

    # 4) character <-> haki
    for b in batches:
        for h in b.get("char_haki", []):
            cs, hs = h.get("character_slug"), h.get("haki_slug")
            if cs in char_id and hs in haki_id:
                s.add(CharacterHaki(character_id=char_id[cs], haki_id=haki_id[hs],
                                    proficiency=h.get("proficiency", "basic")))
                added["haki"] += 1

    # 5) bounties (+ denormalized current bounty)
    for b in batches:
        for bt in b.get("bounties", []):
            cs = bt.get("character_slug")
            if cs not in char_id:
                continue
            ch = bt.get("effective_chapter", 0) or 0
            s.add(Bounty(character_id=char_id[cs], amount=bt.get("amount", 0) or 0,
                         effective_chapter=ch, note=bt.get("note", ""),
                         is_current=bool(bt.get("is_current", False)),
                         is_frozen=bool(bt.get("is_frozen", False)), spoiler_chapter=ch))
            added["bounties"] += 1
            if bt.get("is_current"):
                co = s.get(Character, char_id[cs])
                if co:
                    co.current_bounty = bt.get("amount", 0) or 0; s.add(co)

    # 6) relationships
    for b in batches:
        for r in b.get("relationships", []):
            a, t = r.get("from_slug"), r.get("to_slug")
            if a in char_id and t in char_id and a != t:
                s.add(Relationship(from_id=char_id[a], to_id=char_id[t], kind=r.get("kind", "ally"),
                                   label=r.get("label", ""), spoiler_chapter=r.get("spoiler_chapter", 0) or 0))
                added["relationships"] += 1

    # 7) world: islands
    for i in world.get("islands", []):
        if i["slug"] in island_id:
            continue
        obj = Island(slug=i["slug"], name=i.get("name", ""), name_jp=i.get("name_jp", ""),
                     region=i.get("region", "Grand_Line"), sea=i.get("sea", ""),
                     map_x=i.get("map_x", 50) or 50, map_y=i.get("map_y", 50) or 50,
                     climate_or_type=i.get("climate_or_type", ""), description=i.get("description", ""),
                     spoiler_chapter=i.get("spoiler_chapter", 0) or 0)
        s.add(obj); s.flush(); island_id[i["slug"]] = obj.id
        added["islands"] += 1

    # 8) glossary
    existing_gloss = {g.slug for g in s.exec(select(GlossaryTerm)).all()}
    for g in world.get("glossary", []):
        if g["slug"] in existing_gloss:
            continue
        s.add(GlossaryTerm(slug=g["slug"], term=g.get("term", ""), term_jp=g.get("term_jp", ""),
                           category=g.get("category", "concept"), definition=g.get("definition", ""),
                           canon_tier=(g.get("canon_tier") or "confirmed"),
                           spoiler_chapter=g.get("spoiler_chapter", 0) or 0))
        added["glossary"] += 1

    # 9) timeline
    existing_tl = {t.slug for t in s.exec(select(TimelineEvent)).all()}
    for t in world.get("timeline", []):
        if t["slug"] in existing_tl:
            continue
        s.add(TimelineEvent(slug=t["slug"], title=t.get("title", ""), description=t.get("description", ""),
                            in_world_year=t.get("in_world_year", 0) or 0, order_index=t.get("order_index", 0) or 0,
                            canon_tier=(t.get("canon_tier") or "confirmed"),
                            spoiler_chapter=t.get("spoiler_chapter", 0) or 0))
        added["timeline"] += 1

    print("  expansion merged:", added)


def seed() -> None:
    reset_db()
    with Session(ENGINE) as s:
        # races
        race_id = {}
        for r in RACES:
            obj = Race(**r)
            s.add(obj); s.flush(); race_id[r["slug"]] = obj.id

        # islands
        island_id = {}
        for i in ISLANDS:
            obj = Island(**i)
            s.add(obj); s.flush(); island_id[i["slug"]] = obj.id

        # sagas
        saga_id = {}
        for sg in SAGAS:
            obj = Saga(**sg)
            s.add(obj); s.flush(); saga_id[sg["slug"]] = obj.id

        # arcs
        arc_id = {}
        for (slug, name, saga_slug, order, sc, ec, isl, sp) in ARCS:
            obj = Arc(slug=slug, name=name, saga_id=saga_id.get(saga_slug), order_index=order,
                      start_chapter=sc, end_chapter=ec,
                      primary_island_id=island_id.get(isl) if isl else None,
                      spoiler_chapter=sp)
            s.add(obj); s.flush(); arc_id[slug] = obj.id

        # crews
        crew_id = {}
        for c in CREWS:
            base = c.pop("base_island_slug", None)
            obj = Crew(**c, base_island_id=island_id.get(base) if base else None)
            s.add(obj); s.flush(); crew_id[c["slug"]] = obj.id

        # haki
        haki_id = {}
        for h in HAKI:
            obj = Haki(**h)
            s.add(obj); s.flush(); haki_id[h["slug"]] = obj.id

        # devil fruits (defer current_user_id)
        df_user = {}
        df_id = {}
        for d in DEVIL_FRUITS:
            user_slug = d.pop("current_user_slug", None)
            obj = DevilFruit(**d)
            s.add(obj); s.flush(); df_id[d["slug"]] = obj.id
            if user_slug:
                df_user[d["slug"]] = user_slug

        # characters
        char_id = {}
        for c in CHARACTERS:
            origin = c.pop("origin", None)
            crew_slug = c.pop("crew", None)
            df_slug = c.pop("devil_fruit", None)
            race_slug = c.pop("race", None)
            c.pop("role", None)
            obj = Character(
                **c,
                race_id=race_id.get(race_slug) if race_slug else None,
                origin_island_id=island_id.get(origin) if origin else None,
                current_crew_id=crew_id.get(crew_slug) if crew_slug else None,
                devil_fruit_id=df_id.get(df_slug) if df_slug else None,
            )
            s.add(obj); s.flush(); char_id[c["slug"]] = obj.id

        # patch devil fruit current users
        for df_slug, user_slug in df_user.items():
            df = _get(s, DevilFruit, df_slug)
            if df and user_slug in char_id:
                df.current_user_id = char_id[user_slug]
                s.add(df)

        # swords
        for sw in SWORDS:
            owner_slug = sw.pop("owner_slug", None)
            obj = Sword(**sw, owner_id=char_id.get(owner_slug) if owner_slug else None)
            s.add(obj)

        # bounties
        bounty_current = {}
        for (cslug, amount, ch, note, is_cur, frozen) in BOUNTIES:
            if cslug not in char_id:
                continue
            s.add(Bounty(character_id=char_id[cslug], amount=amount, effective_chapter=ch,
                         note=note, is_current=is_cur, is_frozen=frozen, spoiler_chapter=ch))
            if is_cur:
                bounty_current[cslug] = amount
        # denormalize current bounty onto character
        for cslug, amt in bounty_current.items():
            ch = _get(s, Character, cslug)
            if ch:
                ch.current_bounty = amt
                s.add(ch)

        # attacks
        for a in ATTACKS:
            cs = a.pop("character", None); dfs = a.pop("devil_fruit", None)
            sws = a.pop("sword", None); hks = a.pop("haki", None)
            s.add(Attack(**a,
                         character_id=char_id.get(cs) if cs else None,
                         devil_fruit_id=df_id.get(dfs) if dfs else None,
                         sword_id=None,  # swords linked by name in v1; kept null to avoid extra lookup
                         haki_id=haki_id.get(hks) if hks else None))

        # timeline
        for t in TIMELINE:
            isl = t.pop("island", None); arc = t.pop("arc", None)
            s.add(TimelineEvent(**t,
                                island_id=island_id.get(isl) if isl else None,
                                arc_id=arc_id.get(arc) if arc else None))

        # glossary
        for g in GLOSSARY:
            s.add(GlossaryTerm(**g))

        # character_haki
        for (cs, hk, prof) in CHAR_HAKI:
            if cs in char_id and hk in haki_id:
                s.add(CharacterHaki(character_id=char_id[cs], haki_id=haki_id[hk], proficiency=prof))

        # relationships
        for (a, b, kind, label, sp) in RELATIONSHIPS:
            if a in char_id and b in char_id:
                s.add(Relationship(from_id=char_id[a], to_id=char_id[b], kind=kind, label=label, spoiler_chapter=sp))

        # -------------------------------------------------------------------
        # EXPANSION — generated + fact-checked data merged from expansion.json
        # (produced by the codex-data-expansion workflow). Idempotent: dedups
        # every entity by slug against the hand-curated core above.
        # -------------------------------------------------------------------
        _merge_expansion(s, race_id, island_id, crew_id, df_id, char_id, haki_id)
        _merge_content(s, char_id)

        s.commit()

    # crew membership rows (second pass, fresh session) using the role field
    with Session(ENGINE) as s:
        for c in CHARACTERS_RAW:
            cobj = _get(s, Character, c["slug"])
            crew_slug = c.get("crew")
            if cobj and crew_slug:
                cr = _get(s, Crew, crew_slug)
                if cr:
                    s.add(CharacterCrew(character_id=cobj.id, crew_id=cr.id,
                                        role=c.get("role", ""), is_current=True))
        s.commit()

    print("Seed complete.")


# Keep an untouched copy of character dicts for the membership pass (the main
# loop pops keys off the originals).
import copy as _copy
CHARACTERS_RAW = _copy.deepcopy(CHARACTERS)


if __name__ == "__main__":
    seed()
