/**
 * Kat-Nav-Banner der Testumgebung (Branch `test-environment`): vom Auftraggeber bereitgestellte Motive (176 × 146) für
 * das Mega-Menü, die dort die Banner aus den Angeboten ersetzen. Nur im Build `build:testumgebung` eingebunden
 * (Alias `@katnav-banner` in `vite.config.ts`); main und die Live-Vorschau nutzen `katnavBanner.leer.ts`.
 * `offerId`, wo der Prototyp ein Angebot der Marke hat – sonst führt das Banner auf die Kategorieseite.
 */
import type { KatnavBanner } from './katnavBanner.leer';
import sixt from '../assets/katnav/auto-sixt.webp';
import pitstop from '../assets/katnav/auto-pitstop.webp';
import rentAndTravel from '../assets/katnav/auto-rent-and-travel.webp';
import fidelity from '../assets/katnav/finanzen-fidelity.webp';
import cleos from '../assets/katnav/finanzen-cleos.webp';
import msc from '../assets/katnav/reisen-msc.webp';
import europarcs from '../assets/katnav/reisen-europarcs.webp';
import ruf from '../assets/katnav/reisen-ruf-jugendreisen.webp';
import tiqets from '../assets/katnav/reisen-tiqets.webp';
import boss from '../assets/katnav/mode-boss.webp';
import walbusch from '../assets/katnav/mode-walbusch.webp';
import apollo from '../assets/katnav/mode-apollo.webp';
import tchibo from '../assets/katnav/mode-tchibo.webp';
import blume2000 from '../assets/katnav/freizeit-blume2000.webp';
import osprey from '../assets/katnav/freizeit-osprey.webp';
import haba from '../assets/katnav/freizeit-haba.webp';
import yoursurprise from '../assets/katnav/freizeit-yoursurprise.webp';
import alpy from '../assets/katnav/sport-alpy.webp';
import hammer from '../assets/katnav/sport-hammer.webp';
import oace from '../assets/katnav/sport-oace.webp';
import stox from '../assets/katnav/sport-stox.webp';

import ticketsElvis from '../assets/katnav/tickets-elvis.webp';
import ticketsHeidePark from '../assets/katnav/tickets-heide-park.webp';
import ticketsBerlinTennisOpen from '../assets/katnav/tickets-berlin-tennis-open.webp';
import ticketsHamburgischeStaatsoper from '../assets/katnav/tickets-hamburgische-staatsoper.webp';
import wohnenHark from '../assets/katnav/wohnen-hark.webp';
import wohnenXxxlutz from '../assets/katnav/wohnen-xxxlutz.webp';
import wohnenEmma from '../assets/katnav/wohnen-emma.webp';
import wohnenKleinesKraftwerk from '../assets/katnav/wohnen-kleines-kraftwerk.webp';
import foodDeutscheSee from '../assets/katnav/food-deutsche-see.webp';
import foodAhead from '../assets/katnav/food-ahead.webp';
import foodAg1 from '../assets/katnav/food-ag1.webp';
import foodPrepmymeal from '../assets/katnav/food-prepmymeal.webp';
import technikPhilips from '../assets/katnav/technik-philips.webp';
import technikBauknechtWhirlpoolPrivileg from '../assets/katnav/technik-bauknecht-whirlpool-privileg.webp';
import technikBeyerdynamic from '../assets/katnav/technik-beyerdynamic.webp';
import technikPaulmann from '../assets/katnav/technik-paulmann.webp';
import mobilfunkBlau from '../assets/katnav/mobilfunk-blau.webp';
import mobilfunkTelekom from '../assets/katnav/mobilfunk-telekom.webp';
import mobilfunk1Und1 from '../assets/katnav/mobilfunk-1und1.webp';
import mobilfunkCongstar from '../assets/katnav/mobilfunk-congstar.webp';
import beautyGesundheitQms from '../assets/katnav/beauty-gesundheit-qms.webp';
import beautyGesundheitJeanLen from '../assets/katnav/beauty-gesundheit-jean-len.webp';
import beautyGesundheitStoov from '../assets/katnav/beauty-gesundheit-stoov.webp';
import beautyGesundheitBobbiBrown from '../assets/katnav/beauty-gesundheit-bobbi-brown.webp';
export type { KatnavBanner };

export const katnavBanner: Record<string, KatnavBanner[]> = {
  auto: [
    { id: 'sixt', image: sixt, alt: 'SIXT: bis zu 20 % Rabatt' },
    { id: 'pitstop', image: pitstop, alt: 'pitstop: 15 % Rabatt' },
    { id: 'rent-and-travel', image: rentAndTravel, alt: 'RENT AND TRAVEL: −10 %' },
  ],
  finanzen: [
    { id: 'fidelity', image: fidelity, alt: 'Fidelity International: bis zu 40 % Rabatt', offerId: 'fidelity' },
    { id: 'cleos', image: cleos, alt: 'Cleos: 15 % Rabatt' },
  ],
  reisen: [
    { id: 'msc', image: msc, alt: 'MSC Cruises: 10 % Rabatt' },
    { id: 'europarcs', image: europarcs, alt: 'EuroParcs: 10 %' },
    { id: 'ruf-jugendreisen', image: ruf, alt: 'ruf Jugendreisen: 12 % Rabatt' },
    { id: 'tiqets', image: tiqets, alt: 'Tiqets: über 13 % Rabatt' },
  ],
  mode: [
    { id: 'boss', image: boss, alt: 'BOSS: bis zu −15 %', offerId: 'hugo-boss' },
    { id: 'walbusch', image: walbusch, alt: 'walbusch: 17 % Rabatt', offerId: 'walbusch' },
    { id: 'apollo', image: apollo, alt: 'Apollo: 15 %' },
    { id: 'tchibo', image: tchibo, alt: 'Tchibo: 12 %', offerId: 'tchibo' },
  ],
  freizeit: [
    { id: 'blume2000', image: blume2000, alt: 'BLUME2000: 30 % Rabatt' },
    { id: 'osprey', image: osprey, alt: 'Osprey: 35 %, bis 31. Dezember' },
    { id: 'haba', image: haba, alt: 'HABA: bis zu 30 % Rabatt' },
    { id: 'yoursurprise', image: yoursurprise, alt: 'YourSurprise: 25 %' },
  ],
  sport: [
    { id: 'alpy', image: alpy, alt: 'Alpy.com: 10 %' },
    { id: 'hammer', image: hammer, alt: 'HAMMER: bis zu 19 %' },
    { id: 'oace', image: oace, alt: 'OACE: 15 % off' },
    { id: 'stox', image: stox, alt: 'STOX Energy Socks: −25 %' },
  ],
  tickets: [
    { id: 'elvis', image: ticketsElvis, alt: 'ELVIS – Das Musical: 30 %' },
    { id: 'heide-park', image: ticketsHeidePark, alt: 'Heide Park Resort: 50 % sparen' },
    { id: 'berlin-tennis-open', image: ticketsBerlinTennisOpen, alt: 'Berlin Tennis Open (WTA 500): 20 % sparen' },
    { id: 'hamburgische-staatsoper', image: ticketsHamburgischeStaatsoper, alt: 'Die Hamburgische Staatsoper: bis zu 25 %' },
  ],
  wohnen: [
    { id: 'hark', image: wohnenHark, alt: 'HARK: −15 %' },
    { id: 'xxxlutz', image: wohnenXxxlutz, alt: 'XXXLutz: 10 % Rabatt' },
    { id: 'emma', image: wohnenEmma, alt: 'Emma: unter 20 % Rabatt', offerId: 'emma' },
    { id: 'kleines-kraftwerk', image: wohnenKleinesKraftwerk, alt: 'kleines kraftwerk: −15 %' },
  ],
  food: [
    { id: 'deutsche-see', image: foodDeutscheSee, alt: 'Deutsche See: 20 % Rabatt – Fisch zum Fest' },
    { id: 'ahead', image: foodAhead, alt: 'ahead: −20 %' },
    { id: 'ag1', image: foodAg1, alt: 'AG1: 10 %' },
    { id: 'prepmymeal', image: foodPrepmymeal, alt: 'prepmymeal: −10 %' },
  ],
  technik: [
    { id: 'philips', image: technikPhilips, alt: 'Philips: bis zu 20 % Rabatt', offerId: 'philips' },
    { id: 'bauknecht-whirlpool-privileg', image: technikBauknechtWhirlpoolPrivileg, alt: 'Bauknecht, Whirlpool, privileg: bis zu 35 % Nachlass' },
    { id: 'beyerdynamic', image: technikBeyerdynamic, alt: 'beyerdynamic: 10 % sparen' },
    { id: 'paulmann', image: technikPaulmann, alt: 'Paulmann: 28 % Rabatt auf alle Leuchten' },
  ],
  mobilfunk: [
    { id: 'blau', image: mobilfunkBlau, alt: 'Blau: bis zu 76 % Rabatt' },
    { id: 'telekom', image: mobilfunkTelekom, alt: 'Telekom Business Mobil M: über 40 % sparen' },
    { id: '1und1', image: mobilfunk1Und1, alt: '1&1: bis zu 29 %, 3 Freimonate on top', offerId: '1und1' },
    { id: 'congstar', image: mobilfunkCongstar, alt: 'congstar Allnet Flat M: 20 % Rabatt' },
  ],
  'beauty-gesundheit': [
    { id: 'qms', image: beautyGesundheitQms, alt: 'QMS Medicosmetics: 20 % Rabatt' },
    { id: 'jean-len', image: beautyGesundheitJeanLen, alt: 'Jean&Len: bis zu 15 % Rabatt' },
    { id: 'stoov', image: beautyGesundheitStoov, alt: 'Stoov: −15 %' },
    { id: 'bobbi-brown', image: beautyGesundheitBobbiBrown, alt: 'Bobbi Brown: −35 %' },
  ],
};
