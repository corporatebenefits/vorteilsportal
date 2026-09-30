import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { DragSheet, Icon, IconButton, SearchField } from '@cb/ui';
import { PageContainer } from '../layout/PageContainer';
import { MapCanvas, type MapFocus } from '../components/map/MapCanvas';
import { ClusterPin, MapMarker, OfferPin, UserDot } from '../components/map/MapPins';
import { OfferLocationCard } from '../components/map/OfferLocationCard';
import { findOffer, localOffers, type Offer } from '../data/offers';
import { anchorFor, clusterPins } from '../lib/mapClusters';
import { countLabel, discountLabel } from '../lib/format';
import { useIsDesktop } from '../lib/useMediaQuery';
import { cn } from '../lib/cn';
import { useToast } from '../state/toast';
import mapImage from '../assets/maps/duesseldorf.jpg';

const MAP = { width: 402, height: 764 };
/** Eigener Standort (Figma: blauer Punkt an der Herzogstraße). */
const USER_POSITION = { x: 45, y: 51 };
const ZOOM_STEPS = [1, 1.5, 2, 2.5];

/**
 * Karte „Angebote in Ihrer Nähe" (Pins, Cluster und Vorschau nach Figma cb-App „APP_Karte_Angebote"):
 * Pins mit Rabatt-Signet, Cluster „weitere Angebote", eigener Standort, Suche nach Stadt/PLZ und
 * Vorschaukarte beim Antippen. Desktop: Liste links, Karte rechts. Mobil als normale Webseite:
 * Karte im Seitenfluss, Filialliste darunter, Cluster-Liste im Drag-Sheet.
 */
export function Karte() {
  const isDesktop = useIsDesktop();
  const toast = useToast();
  const location = useLocation();
  const initialId = (location.state as { focus?: string } | null)?.focus;

  const offers = useMemo(() => localOffers().sort((a, b) => a.store!.distanceKm - b.store!.distanceKm), []);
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

  const onSearch = (value: string) => {
    if (!value.trim()) return;
    toast({
      variant: 'info',
      description: `Im Prototyp ist nur der Kartenausschnitt Düsseldorf hinterlegt – „${value.trim()}“ wird hier nicht gesucht.`,
    });
  };

  const controls = (
    <div
      className={cn(
        'absolute right-space-16 z-20 flex flex-col gap-space-8',
        'top-1/2 -translate-y-1/2'
      )}
      data-map-interactive
    >
      <IconButton
        variant="tertiary"
        size="md"
        label="Auf meinen Standort zentrieren"
        icon={<Icon name="location-pin/filled" size="lg" />}
        onClick={() => setFocus({ ...USER_POSITION, key: Date.now() })}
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

  const attribution = (
    <p className="pointer-events-none absolute bottom-space-4 left-space-8 z-20 cdx-type-body-caption text-text-secondary">
      Kartenmotiv aus dem CDX-Figma-File
    </p>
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
      overlay={
        <>
          {controls}
          {attribution}
        </>
      }
    >
      {(stage) => {
        const clusters = clusterPins(
          offers.map((offer) => ({ id: offer.id, ...offer.store!.map })),
          stage
        );
        return (
          <>
            <MapMarker x={USER_POSITION.x} y={USER_POSITION.y}>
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
                    description={discountLabel(offer.discount)}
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
          <OfferLocationCard offer={offer} onSelect={() => select(offer, true)} />
        </li>
      ))}
    </ul>
  );

  /* ── Desktop: Liste links, Karte rechts (im Seitenverhältnis des Motivs, ganz sichtbar) ── */
  if (isDesktop) {
    return (
      <PageContainer className="pt-space-32">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-space-24">
          <section aria-labelledby="karte-titel" className="flex min-w-0 flex-col gap-space-16">
            <header className="flex flex-col gap-space-8">
              <h1 id="karte-titel" className="cdx-type-heading-h2 text-text-primary">
                Angebote in Ihrer Nähe
              </h1>
              <p className="cdx-type-body-medium text-text-secondary">
                {countLabel(offers.length, 'Filiale', 'Filialen')} mit Vorteilen rund um Düsseldorf-Friedrichstadt.
              </p>
            </header>
            <SearchField size="md" placeholder="Stadt oder PLZ eingeben" aria-label="Stadt oder PLZ" onSearch={onSearch} />
            <ul className="grid grid-cols-1 gap-space-12 xl:grid-cols-2">
              {offers.map((offer) => (
                <li key={offer.id}>
                  <OfferLocationCard
                    offer={offer}
                    headingLevel={2}
                    selected={offer.id === selectedId}
                    onSelect={() => select(offer, true)}
                  />
                </li>
              ))}
            </ul>
          </section>
          <div className="relative">
            <div className="sticky top-space-16 aspect-[402/764] h-[calc(100vh-var(--cdx-space-32))] max-h-[860px] min-h-[600px] overflow-hidden rounded-24 border border-border-subtle">
              {map}
              {selected ? (
                <div className="absolute inset-x-space-16 top-space-16 z-30">
                  <OfferLocationCard offer={selected} variant="preview" headingLevel={2} onClose={() => setSelectedId(null)} />
                </div>
              ) : null}
              {clusterIds ? (
                <div className="absolute inset-x-space-16 top-space-16 z-30 flex max-h-[calc(100%-var(--cdx-space-32))] flex-col gap-space-12 overflow-y-auto rounded-24 bg-bg-surface p-space-16 shadow-elevation-modal">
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
        </div>
      </PageContainer>
    );
  }

  /* ── Mobil (Website): Titel, Suche, Karte als Fläche im Seitenfluss, Filialliste darunter ── */
  return (
    <PageContainer className="pt-space-8">
      <div className="flex flex-col gap-space-24">
        <header className="flex flex-col gap-space-8">
          <h1 id="karte-titel" className="font-headline text-type-heading-h3 text-text-primary sm:text-type-heading-h2">
            Angebote in Ihrer Nähe
          </h1>
          <p className="cdx-type-body-medium text-text-secondary">
            {countLabel(offers.length, 'Filiale', 'Filialen')} mit Vorteilen rund um Düsseldorf-Friedrichstadt.
          </p>
        </header>
        <SearchField size="md" placeholder="Stadt oder PLZ eingeben" aria-label="Stadt oder PLZ" onSearch={onSearch} />
        <div className="relative h-[70vh] max-h-[640px] min-h-[420px] overflow-hidden rounded-24 border border-border-subtle">
          {map}
          {selected ? (
            <div className="absolute inset-x-space-12 bottom-space-12 z-30">
              <OfferLocationCard offer={selected} variant="preview" headingLevel={2} onClose={() => setSelectedId(null)} />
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
