import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DragSheet, Icon, IconButton, SearchField } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { MapCanvas, type MapFocus, type MapView } from '../components/map/MapCanvas';
import { ClusterPin, MapMarker, OfferPin, UserDot } from '../components/map/MapPins';
import { OfferLocationCard } from '../components/map/OfferLocationCard';
import { findOffer, localOffers, type Offer } from '../data/offers';
import { DEFAULT_LOCATION, distanceKm, findPlace, geoToMap, type MapLocation } from '../lib/mapGeo';
import { anchorFor, clusterPins } from '../lib/mapClusters';
import { countLabel } from '../lib/format';
import { useIsDesktop } from '../lib/useMediaQuery';
import { cn } from '../lib/cn';
import { useToast } from '../state/toast';
import mapImage from '../assets/maps/berlin-mitte.jpg';

const MAP = { width: 1200, height: 1200 };
const ZOOM_STEPS = [1, 1.5, 2, 2.5];

/**
 * Karte „Angebote in Ihrer Nähe" (Pins, Cluster und Vorschau nach Figma cb-App „APP_Karte_Angebote"):
 * Pins mit Rabatt-Signet, Cluster „weitere Angebote", eigener Standort und Vorschaukarte beim Antippen.
 * Der Standort steht über der Liste und lässt sich ändern (Stadt/PLZ) oder ermitteln (Ortung des Browsers);
 * Entfernungen und Reihenfolge richten sich danach. Desktop: Karte randlos über zwei Drittel der Fläche
 * unter der Navigation, links die Angebote, die im sichtbaren Kartenausschnitt liegen. Mobil als normale
 * Webseite: Karte im Seitenfluss, Filialliste darunter, Cluster-Liste im Drag-Sheet.
 */
/** „Standort ermitteln" – Zielscheibe (Material Icons „my_location"); in @cb/ui gibt es dafür kein Icon. */
function LocateIcon({ className }: { className?: string | undefined }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3A8.994 8.994 0 0 0 13 3.06V1h-2v2.06A8.994 8.994 0 0 0 3.06 11H1v2h2.06A8.994 8.994 0 0 0 11 20.94V23h2v-2.06A8.994 8.994 0 0 0 20.94 13H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z" />
    </svg>
  );
}

function StandortFeld({
  location,
  onChange,
}: {
  location: MapLocation;
  onChange: (location: MapLocation) => void;
}) {
  // Das Feld zeigt den aktuellen Standort; zum Ändern wird es überschrieben.
  const [query, setQuery] = useState(location.label);
  useEffect(() => setQuery(location.label), [location]);
  // Fehler (Ort außerhalb des Ausschnitts, Ortung nicht möglich) erscheinen als Fehler-Toast, nicht unter dem Feld.
  const toast = useToast();
  const fail = (description: string) => toast({ variant: 'error', description });
  const [locating, setLocating] = useState(false);

  const search = (value: string) => {
    const term = value.trim();
    if (!term || term === location.label) return;
    const place = findPlace(term);
    if (!place) {
      fail(
        `„${term}“ liegt außerhalb des Kartenausschnitts Berlin-Mitte. Möglich sind zum Beispiel 10115, 10178, Alexanderplatz oder Potsdamer Platz.`
      );
      return;
    }
    onChange(place);
  };

  const locate = () => {
    if (!('geolocation' in navigator)) {
      fail('Ihr Browser unterstützt keine Standortermittlung. Bitte geben Sie Stadt oder PLZ ein.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        const point = geoToMap(position.coords.latitude, position.coords.longitude);
        if (!point) {
          fail(
            `Ihr ermittelter Standort liegt außerhalb des Kartenausschnitts Berlin-Mitte – es bleibt bei ${location.label}.`
          );
          return;
        }
        onChange({ label: 'Ihr aktueller Standort', ...point });
      },
      () => {
        setLocating(false);
        fail(
          'Der Standort konnte nicht ermittelt werden. Bitte erlauben Sie den Zugriff im Browser oder geben Sie Stadt oder PLZ ein.'
        );
      },
      { timeout: 8000, maximumAge: 60000 }
    );
  };

  return (
    <div className="flex flex-col gap-space-12">
      {/* „Standort ermitteln" sitzt als Icon rechts im Suchfeld – gespiegelt zur Lupe links (24er-Icon, 12 vom Rand,
          8 zum Text). Das Feld hält rechts dafür Platz frei; das Löschen-X der Bibliothek steht links daneben. */}
      <div className="relative">
        <SearchField
          size="md"
          className="!pr-[44px]"
          placeholder="Stadt oder PLZ eingeben"
          aria-label="Ihr Standort: Stadt oder PLZ"
          onFocus={(event) => event.currentTarget.select()}
          value={query}
          onValueChange={(value) => {
            setQuery(value);
          }}
          onSearch={search}
        />
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          aria-label={locating ? 'Standort wird ermittelt' : 'Standort ermitteln'}
          title="Standort ermitteln"
          className="absolute right-space-4 top-1/2 grid h-space-40 w-space-40 -translate-y-1/2 cursor-pointer place-items-center rounded-pill border-0 bg-transparent p-space-0 text-icon-primary hover:bg-bg-hover focus-visible:shadow-[var(--cdx-focus-ring)] focus-visible:outline-none disabled:cursor-default"
        >
          <LocateIcon className={locating ? 'animate-pulse' : undefined} />
        </button>
      </div>
    </div>
  );
}

export function Karte() {
  const isDesktop = useIsDesktop();
  const location = useLocation();
  const initialId = (location.state as { focus?: string } | null)?.focus;

  const [userLocation, setUserLocation] = useState<MapLocation>(DEFAULT_LOCATION);
  const [view, setView] = useState<MapView | null>(null);
  /* Entfernung zum gewählten Standort; am Ausgangsstandort gelten die hinterlegten Werte. */
  const distanceOf = useMemo(
    () => (offer: Offer) =>
      userLocation === DEFAULT_LOCATION ? offer.store!.distanceKm : distanceKm(userLocation, offer.store!.map),
    [userLocation]
  );
  const offers = useMemo(() => localOffers().sort((a, b) => distanceOf(a) - distanceOf(b)), [distanceOf]);
  /* Desktop: Die Liste zeigt, was im sichtbaren Kartenausschnitt liegt. */
  const visibleOffers = useMemo(
    () =>
      view
        ? offers.filter(({ store }) => {
            const { x, y } = store!.map;
            return x >= view.x0 && x <= view.x1 && y >= view.y0 && y <= view.y1;
          })
        : offers,
    [offers, view]
  );
  const [selectedId, setSelectedId] = useState<string | null>(initialId ?? null);
  const [clusterIds, setClusterIds] = useState<string[] | null>(null);
  const [zoomIndex, setZoomIndex] = useState(initialId ? 1 : 0);
  const [focus, setFocus] = useState<MapFocus | null>(() => {
    const offer = findOffer(initialId);
    return offer?.store ? { ...offer.store.map, key: `init-${offer.id}` } : null;
  });

  const selected = offers.find((offer) => offer.id === selectedId) ?? null;
  const zoom = ZOOM_STEPS[zoomIndex] ?? 1;

  const select = (offer: Offer, center = false) => {
    setSelectedId(offer.id);
    setClusterIds(null);
    if (center && offer.store) setFocus({ ...offer.store.map, key: `${offer.id}-${Date.now()}` });
  };

  const changeLocation = (next: MapLocation) => {
    setUserLocation(next);
    setSelectedId(null);
    setClusterIds(null);
    setFocus({ x: next.x, y: next.y, key: `standort-${Date.now()}` });
  };

  /* Desktop: Die Fläche füllt den Viewport unter der Navigation – deren Höhe wird gemessen. */
  const frameRef = useRef<HTMLDivElement>(null);
  const [frameTop, setFrameTop] = useState(0);
  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => setFrameTop(Math.round(frame.getBoundingClientRect().top + window.scrollY));
    update();
    window.addEventListener('resize', update);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(update);
    observer?.observe(document.body);
    return () => {
      window.removeEventListener('resize', update);
      observer?.disconnect();
    };
  }, [isDesktop]);
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (!selectedId) return;
    listRef.current?.querySelector(`[data-offer="${selectedId}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selectedId]);

  const controls = (
    <div
      className={cn(
        // Unten rechts in der Ecke, mit dem Seitenabstand der Navigation (16, ab 1000: 32) nach rechts und unten.
        'absolute bottom-space-16 right-space-16 z-20 flex flex-col gap-space-8 md:bottom-space-32 md:right-space-32'
      )}
      data-map-interactive
    >
      <IconButton
        variant="tertiary"
        size="md"
        label="Auf meinen Standort zentrieren"
        icon={<LocateIcon />}
        onClick={() => setFocus({ x: userLocation.x, y: userLocation.y, key: Date.now() })}
        className="rounded-8 bg-bg-surface text-icon-primary shadow-elevation-control hover:bg-neutral-100"
      />
      <IconButton
        variant="tertiary"
        size="md"
        label="Karte vergrößern"
        icon={<Icon name="plus" size="lg" />}
        disabled={zoomIndex === ZOOM_STEPS.length - 1}
        onClick={() => setZoomIndex((index) => Math.min(ZOOM_STEPS.length - 1, index + 1))}
        className="rounded-8 bg-bg-surface text-icon-primary shadow-elevation-control hover:bg-neutral-100"
      />
      <IconButton
        variant="tertiary"
        size="md"
        label="Karte verkleinern"
        icon={<Icon name="minus" size="lg" />}
        disabled={zoomIndex === 0}
        onClick={() => setZoomIndex((index) => Math.max(0, index - 1))}
        className="rounded-8 bg-bg-surface text-icon-primary shadow-elevation-control hover:bg-neutral-100"
      />
    </div>
  );

  const map = (
    <MapCanvas
      image={mapImage}
      imageWidth={MAP.width}
      imageHeight={MAP.height}
      zoom={zoom}
      focus={focus}
      label="Karte mit Angeboten in Ihrer Nähe"
      className="h-full w-full"
      onViewChange={setView}
      overlay={
controls
      }
    >
      {(stage) => {
        const clusters = clusterPins(
          offers.map((offer) => ({ id: offer.id, ...offer.store!.map })),
          stage
        );
        return (
          <>
            <MapMarker x={userLocation.x} y={userLocation.y}>
              <UserDot />
            </MapMarker>
            {clusters.map((cluster) => {
              const anchor = anchorFor(cluster.x, stage.width);
              if (cluster.ids.length > 1) {
                return (
                  <MapMarker key={cluster.key} x={cluster.x} y={cluster.y} anchor={anchor}>
                    <ClusterPin count={cluster.ids.length} onSelect={() => setClusterIds(cluster.ids)} />
                  </MapMarker>
                );
              }
              const offer = findOffer(cluster.ids[0]);
              if (!offer) return null;
              const isSelected = offer.id === selectedId;
              return (
                <MapMarker key={cluster.key} x={cluster.x} y={cluster.y} anchor={anchor} raised={isSelected}>
                  <OfferPin
                    label={offer.brand}
                    description={offer.discountText}
                    selected={isSelected}
                    onSelect={() => select(offer)}
                  />
                </MapMarker>
              );
            })}
          </>
        );
      }}
    </MapCanvas>
  );

  const clusterOffers = (clusterIds ?? []).map((id) => findOffer(id)).filter((offer): offer is Offer => Boolean(offer));

  const clusterList = (
    <ul className="flex flex-col gap-space-12">
      {clusterOffers.map((offer) => (
        <li key={offer.id}>
          <OfferLocationCard offer={offer} distanceKm={distanceOf(offer)} onSelect={() => select(offer, true)} />
        </li>
      ))}
    </ul>
  );

  /* ── Desktop (Figma CDX-Token 2568:22651): links die Angebote im sichtbaren Ausschnitt, rechts die Karte. Die linke
     Spalte beginnt an der linken Kante des Inhaltsrasters (nicht am Fensterrand) und ist fest 376 px breit; die Karte
     läuft rechts über das Raster hinaus bis zum Fensterrand. ── */
  if (isDesktop) {
    return (
      <main id="main" tabIndex={-1} className="outline-none">
        <div
          ref={frameRef}
          className="grid min-h-[560px] grid-cols-[calc(var(--cb-karte-gutter)+400px)_minmax(0,1fr)]"
          style={{
            height: `calc(100vh - ${frameTop}px)`,
            ['--cb-karte-gutter' as string]: 'max(32px, calc((100vw - var(--cdx-layout-container-max)) / 2))',
          }}
        >
          <section aria-labelledby="karte-titel" className="flex min-h-0 min-w-0 flex-col">
            <header className="flex flex-col gap-space-16 border-b border-border-subtle pb-space-16 pl-[var(--cb-karte-gutter)] pr-space-24 pt-space-24">
              <h1 id="karte-titel" className="cdx-type-heading-h2 text-text-primary">
                Angebote in Ihrer Nähe
              </h1>
              <StandortFeld location={userLocation} onChange={changeLocation} />
              <p role="status" className="m-0 cdx-type-body-small text-text-secondary">
                {countLabel(visibleOffers.length, 'Angebot', 'Angebote')} im Kartenausschnitt
                {visibleOffers.length < offers.length ? ` (von ${offers.length})` : ''}
              </p>
            </header>
            {visibleOffers.length ? (
              <ul ref={listRef} className="m-0 flex min-h-0 flex-1 list-none flex-col gap-space-8 overflow-y-auto py-space-16 pl-[calc(var(--cb-karte-gutter)-12px)] pr-space-12">
                {visibleOffers.map((offer) => (
                  <li key={offer.id} data-offer={offer.id}>
                    <OfferLocationCard
                      offer={offer}
                      headingLevel={2}
                      showTeaser
                      distanceKm={distanceOf(offer)}
                      selected={offer.id === selectedId}
                      onSelect={() => select(offer, true)}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="m-0 py-space-16 pl-[var(--cb-karte-gutter)] pr-space-24 cdx-type-body-medium text-text-secondary">
                In diesem Kartenausschnitt liegt kein Angebot. Verschieben oder verkleinern Sie die Karte.
              </p>
            )}
          </section>
          <div className="relative min-h-0 overflow-hidden border-0 border-l border-solid border-[var(--cdx-color-neutral-400)]">
            {map}
            {selected ? (
              <div className="absolute left-space-16 top-space-16 z-30 w-[min(420px,calc(100%-88px))]">
                <OfferLocationCard
                  offer={selected}
                  variant="preview"
                  headingLevel={2}
                  distanceKm={distanceOf(selected)}
                  onClose={() => setSelectedId(null)}
                />
              </div>
            ) : null}
            {clusterIds ? (
              <div className="absolute left-space-16 top-space-16 z-30 flex max-h-[calc(100%-var(--cdx-space-32))] w-[min(420px,calc(100%-88px))] flex-col gap-space-12 overflow-y-auto rounded-24 bg-bg-surface p-space-16 shadow-elevation-modal">
                <div className="flex items-center justify-between gap-space-8">
                  <h2 className="cdx-type-heading-h3 text-text-primary">Angebote an diesem Ort</h2>
                  <IconButton
                    variant="tertiary"
                    size="md"
                    label="Liste schließen"
                    icon={<Icon name="close" size="lg" />}
                    onClick={() => setClusterIds(null)}
                    className="text-icon-primary"
                  />
                </div>
                {clusterList}
              </div>
            ) : null}
          </div>
        </div>
      </main>
    );
  }

  /* ── Mobil (Website): Titel, Suche, Karte als Fläche im Seitenfluss, Filialliste darunter ── */
  return (
    <PageContainer>
      <div className="flex flex-col gap-space-24">
        <header className="flex flex-col gap-space-8">
          <h1 id="karte-titel" className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">
            Angebote in Ihrer Nähe
          </h1>
          <p className="cdx-type-body-medium text-text-secondary">
            {countLabel(offers.length, 'Standort', 'Standorte')} mit Vorteilen in Ihrer Umgebung.
          </p>
        </header>
        <StandortFeld location={userLocation} onChange={changeLocation} />
        <div className="relative h-[70vh] max-h-[640px] min-h-[420px] overflow-hidden rounded-24 border border-border-subtle">
          {map}
          {selected ? (
            <div className="absolute inset-x-space-12 bottom-space-12 z-30">
              <OfferLocationCard offer={selected} variant="preview" headingLevel={2} distanceKm={distanceOf(selected)} onClose={() => setSelectedId(null)} />
            </div>
          ) : null}
        </div>
        <section aria-labelledby="filialen" className="flex flex-col gap-space-16">
          <h2 id="filialen" className="cdx-type-heading-h3 text-text-primary">
            Alle Filialen
          </h2>
          <ul className="flex flex-col gap-space-12">
            {offers.map((offer) => (
              <li key={offer.id}>
                <OfferLocationCard
                  offer={offer}
                  distanceKm={distanceOf(offer)}
                  selected={offer.id === selectedId}
                  onSelect={() => {
                    select(offer, true);
                    document.getElementById('karte-titel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
      <DragSheet
        open={clusterIds !== null}
        onOpenChange={(open) => {
          if (!open) setClusterIds(null);
        }}
        title="Angebote an diesem Ort"
        height="m"
      >
        {clusterList}
      </DragSheet>
    </PageContainer>
  );
}
