// What svelte-calendar says on its buttons, in the languages this site has besides the
// widget's own English. Its counted words ("+3 more") take a function, which an attribute
// cannot carry; the sample week never needs them.
import type { CalendarLabels } from '@nomideusz/svelte-calendar';

type Words = Pick<
	CalendarLabels,
	| 'today'
	| 'yesterday'
	| 'tomorrow'
	| 'day'
	| 'week'
	| 'month'
	| 'now'
	| 'allDay'
	| 'noEvents'
	| 'goToToday'
	| 'previousDay'
	| 'nextDay'
	| 'previousWeek'
	| 'nextWeek'
	| 'previousMonth'
	| 'nextMonth'
	| 'calendar'
	| 'viewMode'
	| 'dayNavigation'
	| 'weekNavigation'
	| 'dayPlanner'
	| 'scrollableDayPlanner'
	| 'weekAhead'
	| 'currentTime'
	| 'createEvent'
	| 'inProgress'
	| 'upNext'
	| 'showLess'
>;

export const calendarWords: Record<string, Words> = {
	pl: {
		today: 'Dziś',
		yesterday: 'Wczoraj',
		tomorrow: 'Jutro',
		day: 'Dzień',
		week: 'Tydzień',
		month: 'Miesiąc',
		now: 'teraz',
		allDay: 'Cały dzień',
		noEvents: 'Brak wydarzeń',
		goToToday: 'Przejdź do dzisiaj',
		previousDay: 'Poprzedni dzień',
		nextDay: 'Następny dzień',
		previousWeek: 'Poprzedni tydzień',
		nextWeek: 'Następny tydzień',
		previousMonth: 'Poprzedni miesiąc',
		nextMonth: 'Następny miesiąc',
		calendar: 'Kalendarz',
		viewMode: 'Widok',
		dayNavigation: 'Wybór dnia',
		weekNavigation: 'Wybór tygodnia',
		dayPlanner: 'Plan dnia',
		scrollableDayPlanner: 'Przewijany plan dnia',
		weekAhead: 'Plan tygodnia',
		currentTime: 'Aktualna godzina',
		createEvent: 'Dodaj wydarzenie',
		inProgress: 'w trakcie',
		upNext: 'Następne',
		showLess: 'Pokaż mniej'
	},
	de: {
		today: 'Heute',
		yesterday: 'Gestern',
		tomorrow: 'Morgen',
		day: 'Tag',
		week: 'Woche',
		month: 'Monat',
		now: 'jetzt',
		allDay: 'Ganztägig',
		noEvents: 'Keine Termine',
		goToToday: 'Zu heute',
		previousDay: 'Vorheriger Tag',
		nextDay: 'Nächster Tag',
		previousWeek: 'Vorherige Woche',
		nextWeek: 'Nächste Woche',
		previousMonth: 'Vorheriger Monat',
		nextMonth: 'Nächster Monat',
		calendar: 'Kalender',
		viewMode: 'Ansicht',
		dayNavigation: 'Tag wählen',
		weekNavigation: 'Woche wählen',
		dayPlanner: 'Tagesplan',
		scrollableDayPlanner: 'Scrollbarer Tagesplan',
		weekAhead: 'Wochenplan',
		currentTime: 'Aktuelle Uhrzeit',
		createEvent: 'Termin anlegen',
		inProgress: 'läuft gerade',
		upNext: 'Als Nächstes',
		showLess: 'Weniger anzeigen'
	},
	fr: {
		today: 'Aujourd’hui',
		yesterday: 'Hier',
		tomorrow: 'Demain',
		day: 'Jour',
		week: 'Semaine',
		month: 'Mois',
		now: 'maintenant',
		allDay: 'Toute la journée',
		noEvents: 'Aucun événement',
		goToToday: 'Revenir à aujourd’hui',
		previousDay: 'Jour précédent',
		nextDay: 'Jour suivant',
		previousWeek: 'Semaine précédente',
		nextWeek: 'Semaine suivante',
		previousMonth: 'Mois précédent',
		nextMonth: 'Mois suivant',
		calendar: 'Calendrier',
		viewMode: 'Vue',
		dayNavigation: 'Choix du jour',
		weekNavigation: 'Choix de la semaine',
		dayPlanner: 'Planning du jour',
		scrollableDayPlanner: 'Planning du jour, à faire défiler',
		weekAhead: 'Planning de la semaine',
		currentTime: 'Heure actuelle',
		createEvent: 'Ajouter un événement',
		inProgress: 'en cours',
		upNext: 'À suivre',
		showLess: 'Afficher moins'
	},
	uk: {
		today: 'Сьогодні',
		yesterday: 'Вчора',
		tomorrow: 'Завтра',
		day: 'День',
		week: 'Тиждень',
		month: 'Місяць',
		now: 'зараз',
		allDay: 'Весь день',
		noEvents: 'Немає подій',
		goToToday: 'Перейти до сьогодні',
		previousDay: 'Попередній день',
		nextDay: 'Наступний день',
		previousWeek: 'Попередній тиждень',
		nextWeek: 'Наступний тиждень',
		previousMonth: 'Попередній місяць',
		nextMonth: 'Наступний місяць',
		calendar: 'Календар',
		viewMode: 'Вигляд',
		dayNavigation: 'Вибір дня',
		weekNavigation: 'Вибір тижня',
		dayPlanner: 'План дня',
		scrollableDayPlanner: 'План дня з прокруткою',
		weekAhead: 'План тижня',
		currentTime: 'Поточний час',
		createEvent: 'Додати подію',
		inProgress: 'триває',
		upNext: 'Далі',
		showLess: 'Показати менше'
	}
};
