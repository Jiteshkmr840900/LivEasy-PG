import React, { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Star,
  Sparkles,
  Wifi,
  Utensils,
  Wind,
  BedDouble,
  SlidersHorizontal,
  ArrowRight,
  RotateCcw,
  Lock,
  LogIn,
} from 'lucide-react';
import { AMENITIES_LIST, formatINR } from '../utils/format';
import PGDetailModal from './PGDetailModal';
import RoomBookingModal from './RoomBookingModal';

export default function TenantFinder({ data, currentUser, onRequireLogin, onSubmitBooking }) {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('All');
  const [gender, setGender] = useState('All');
  const [sharing, setSharing] = useState('All');
  const [maxBudget, setMaxBudget] = useState(20000);
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState('recommended');
  const [visibleCount, setVisibleCount] = useState(12);
  const [activePG, setActivePG] = useState(null);
  const [bookingTarget, setBookingTarget] = useState(null); // { propertyId, roomId }

  const cities = useMemo(
    () => ['All', ...Array.from(new Set(data.properties.map((p) => p.city)))],
    [data.properties]
  );

  const getPropertyMeta = (property) => {
    const pgRooms = data.rooms.filter((r) => r.propertyId === property.id);
    const totalBeds = pgRooms.reduce((sum, r) => sum + r.totalBeds, 0);
    const occupiedBeds = data.tenants.filter(
      (t) => t.propertyId === property.id && t.status === 'Active'
    ).length;
    const freeBeds = Math.max(0, totalBeds - occupiedBeds);
    const minRent = pgRooms.length ? Math.min(...pgRooms.map((r) => r.rent)) : 0;
    const sharingTypes = Array.from(new Set(pgRooms.map((r) => r.sharing)));
    return { pgRooms, totalBeds, occupiedBeds, freeBeds, minRent, sharingTypes };
  };

  const totalOpenBeds = useMemo(() => {
    const total = data.rooms.reduce((s, r) => s + r.totalBeds, 0);
    const occ = data.tenants.filter((t) => t.status === 'Active').length;
    return Math.max(0, total - occ);
  }, [data.rooms, data.tenants]);

  const lowestRent = useMemo(() => {
    if (!data.rooms.length) return null;
    return Math.min(...data.rooms.map((r) => Number(r.rent)));
  }, [data.rooms]);

  const avgRating = useMemo(() => {
    if (!data.properties.length) return null;
    const sum = data.properties.reduce((s, p) => s + Number(p.rating || 0), 0);
    return (sum / data.properties.length).toFixed(1);
  }, [data.properties]);

  const filteredPGs = useMemo(() => {
    const list = data.properties
      .map((p) => ({ property: p, meta: getPropertyMeta(p) }))
      .filter(({ property, meta }) => {
        const q = query.trim().toLowerCase();
        const matchesQuery =
          !q ||
          property.name.toLowerCase().includes(q) ||
          property.area.toLowerCase().includes(q) ||
          property.city.toLowerCase().includes(q);
        const matchesCity = city === 'All' || property.city === city;
        const matchesGender = gender === 'All' || property.gender === gender;
        const matchesSharing =
          sharing === 'All' || meta.sharingTypes.includes(sharing);
        const matchesBudget = meta.minRent === 0 || meta.minRent <= maxBudget;
        const matchesAmenities = selectedAmenities.every((a) =>
          property.amenities.includes(a)
        );
        return (
          matchesQuery &&
          matchesCity &&
          matchesGender &&
          matchesSharing &&
          matchesBudget &&
          matchesAmenities
        );
      });

    if (sortBy === 'price-asc') {
      list.sort((a, b) => a.meta.minRent - b.meta.minRent);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.meta.minRent - a.meta.minRent);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => Number(b.property.rating) - Number(a.property.rating));
    } else if (sortBy === 'beds') {
      list.sort((a, b) => b.meta.freeBeds - a.meta.freeBeds);
    }
    return list;
  }, [data.properties, data.rooms, data.tenants, query, city, gender, sharing, maxBudget, selectedAmenities, sortBy]);

  const displayedPGs = useMemo(
    () => filteredPGs.slice(0, visibleCount),
    [filteredPGs, visibleCount]
  );

  const toggleAmenity = (amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((x) => x !== amenity) : [...prev, amenity]
    );
  };

  const clearFilters = () => {
    setQuery('');
    setCity('All');
    setGender('All');
    setSharing('All');
    setMaxBudget(20000);
    setSelectedAmenities([]);
  };

  const hasFilters =
    query || city !== 'All' || gender !== 'All' || sharing !== 'All' || maxBudget < 20000 || selectedAmenities.length > 0;

  return (
    <div className="container">
      {/* Hero Banner */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={13} /> Zero Brokerage · Verified Indian PGs
          </div>
          <h1>Find your next PG room that actually feels like home.</h1>
          <p>
            Search verified Boys, Girls &amp; Co-ed PGs with real-time bed availability, transparent rent, food menu, and instant booking requests.
          </p>

          <div className="hero-search">
            <div className="hero-input-wrap">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search PG, area or city..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="hero-input-wrap">
              <MapPin size={16} />
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c === 'All' ? 'All Cities' : c}
                  </option>
                ))}
              </select>
            </div>
            <div className="hero-input-wrap">
              <BedDouble size={16} />
              <select value={sharing} onChange={(e) => setSharing(e.target.value)}>
                <option value="All">Any Sharing</option>
                <option value="Single">Single Room</option>
                <option value="Double">Double Sharing</option>
                <option value="Triple">Triple Sharing</option>
              </select>
            </div>
            <div className="hero-input-wrap">
              <SlidersHorizontal size={15} />
              <select value={maxBudget} onChange={(e) => setMaxBudget(Number(e.target.value))}>
                <option value={20000}>Any Budget</option>
                <option value={6500}>Up to ₹6,500</option>
                <option value={9000}>Up to ₹9,000</option>
                <option value={12000}>Up to ₹12,000</option>
                <option value={15000}>Up to ₹15,000</option>
              </select>
            </div>
            <button
              type="button"
              className="btn btn-accent"
              onClick={() => {
                const el = document.getElementById('pg-results');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              Explore PGs
            </button>
          </div>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <strong className="tabular">{data.properties.length}</strong>
            <span>Verified Properties</span>
          </div>
          <div className="hero-stat">
            <strong className="tabular">{totalOpenBeds}</strong>
            <span>Beds Available Now</span>
          </div>
          <div className="hero-stat">
            <strong className="tabular">{lowestRent !== null ? `${formatINR(lowestRent)}+` : '—'}</strong>
            <span>Starting Monthly Rent</span>
          </div>
          <div className="hero-stat">
            <strong className="tabular">{avgRating !== null ? `${avgRating}★` : '—'}</strong>
            <span>Average Resident Rating</span>
          </div>
        </div>
      </section>

      {/* Guest Info Banner */}
      {!currentUser && (
        <div
          className="card"
          style={{
            padding: '12px 18px',
            marginBottom: 18,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'var(--accent-soft)',
            borderColor: '#f2cba8',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: 'var(--accent-hover)', fontSize: 13.5 }}>
            <Lock size={16} />
            <span>
              <strong>Guest Mode:</strong> Aap saare PGs, rent aur food menu dekh sakte ho. <strong>Room book karne ke liye login mandatory hai.</strong>
            </span>
          </div>
          <button
            type="button"
            className="btn btn-accent btn-sm"
            onClick={() => onRequireLogin('login', 'Sign in or create an account to book a PG room.')}
          >
            <LogIn size={14} /> Login / Register
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div id="pg-results" className="filter-bar">
        <div className="chip-row">
          {['All', 'Co-ed', 'Boys', 'Girls'].map((g) => (
            <button
              key={g}
              type="button"
              className={`chip ${gender === g ? 'active' : ''}`}
              onClick={() => setGender(g)}
            >
              {g === 'All' ? 'All PGs' : g}
            </button>
          ))}
          <span style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 4px' }} />
          {AMENITIES_LIST.slice(0, 5).map((amenity) => (
            <button
              key={amenity}
              type="button"
              className={`chip ${selectedAmenities.includes(amenity) ? 'active' : ''}`}
              onClick={() => toggleAmenity(amenity)}
            >
              {amenity === 'WiFi' && <Wifi size={12} />}
              {amenity === 'Food Included' && <Utensils size={12} />}
              {amenity === 'AC' && <Wind size={12} />}
              {amenity}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <select
            className="select"
            style={{ width: 'auto', padding: '6px 10px', fontSize: 12.5 }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort PGs"
          >
            <option value="recommended">Sort: Recommended</option>
            <option value="price-asc">Rent: Low to High</option>
            <option value="price-desc">Rent: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="beds">Most Beds Open</option>
          </select>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>
            {filteredPGs.length} {filteredPGs.length === 1 ? 'PG found' : 'PGs found'}
          </span>
          {hasFilters && (
            <button type="button" className="btn btn-ghost btn-sm" onClick={clearFilters}>
              <RotateCcw size={13} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* PG Cards Grid */}
      {filteredPGs.length === 0 ? (
        <div className="empty-state card">
          <BedDouble size={40} style={{ margin: '0 auto', opacity: 0.45 }} />
          <h3>{data.properties.length === 0 ? 'No PG properties listed yet' : 'No matching PGs found'}</h3>
          <p>
            {data.properties.length === 0
              ? 'Register or sign in as a PG Owner to add your first PG property and rooms in real time.'
              : 'Try widening your budget or clearing a few filters.'}
          </p>
          {hasFilters ? (
            <button type="button" className="btn btn-primary" style={{ marginTop: 14 }} onClick={clearFilters}>
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-accent"
              style={{ marginTop: 14 }}
              onClick={() =>
                onRequireLogin('register', 'Create a PG Owner account to list your first property.', 'OWNER')
              }
            >
              Register as PG Owner
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="pg-grid">
            {displayedPGs.map(({ property, meta }) => (
            <article key={property.id} className="pg-card">
              <div className="pg-card-media">
                <img src={property.image} alt={property.name} />
                <div className="pg-card-top-badges">
                  <span className="glass-badge">
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background:
                          property.gender === 'Girls'
                            ? '#db2777'
                            : property.gender === 'Boys'
                            ? '#2563eb'
                            : '#0f5c56',
                      }}
                    />
                    {property.gender}
                  </span>
                  <span className="glass-badge tabular">
                    <Star size={12} fill="#f59e0b" color="#f59e0b" />
                    {property.rating}
                  </span>
                </div>
              </div>

              <div className="pg-card-body">
                <div>
                  <h3 className="pg-card-title">{property.name}</h3>
                  <div className="pg-card-loc">
                    <MapPin size={13} />
                    <span>
                      {property.area}, {property.city}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <span className={`badge ${meta.freeBeds > 0 ? 'badge-success' : 'badge-danger'}`}>
                    {meta.freeBeds > 0 ? `${meta.freeBeds} beds open` : 'Full'}
                  </span>
                  {meta.sharingTypes.map((s) => (
                    <span key={s} className="badge badge-neutral">
                      {s}
                    </span>
                  ))}
                </div>

                <div className="amenity-mini-list">
                  {property.amenities.slice(0, 4).map((a) => (
                    <span key={a} className="amenity-mini">
                      {a}
                    </span>
                  ))}
                  {property.amenities.length > 4 && (
                    <span className="amenity-mini">+{property.amenities.length - 4} more</span>
                  )}
                </div>

                <div className="pg-card-footer">
                  <div className="price-block">
                    <div className="price-label">Starts from</div>
                    <div className="price-val tabular">
                      {formatINR(meta.minRent)} <span>/mo</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActivePG(property)}
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        setBookingTarget({ propertyId: property.id, roomId: '' })
                      }
                    >
                      Book Room <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
          </div>
          {filteredPGs.length > displayedPGs.length && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 26, flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: 13, color: 'var(--text-subtle)' }}>
                Showing {displayedPGs.length} of {filteredPGs.length} PGs
              </span>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setVisibleCount((c) => c + 12)}
              >
                Load More PGs (+{Math.min(12, filteredPGs.length - displayedPGs.length)})
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setVisibleCount(filteredPGs.length)}
              >
                Show All ({filteredPGs.length})
              </button>
            </div>
          )}
        </>
      )}

      {activePG && (
        <PGDetailModal
          property={activePG}
          rooms={data.rooms}
          tenants={data.tenants}
          foodMenu={data.foodMenu}
          currentUser={currentUser}
          onRequireLogin={onRequireLogin}
          onOpenBookingForm={(propertyId, roomId) => {
            setActivePG(null);
            setBookingTarget({ propertyId, roomId });
          }}
          onClose={() => setActivePG(null)}
          onSubmitBooking={onSubmitBooking}
        />
      )}

      {bookingTarget && (
        <RoomBookingModal
          properties={data.properties}
          rooms={data.rooms}
          tenants={data.tenants}
          initialPropertyId={bookingTarget.propertyId}
          initialRoomId={bookingTarget.roomId}
          currentUser={currentUser}
          onRequireLogin={onRequireLogin}
          onClose={() => setBookingTarget(null)}
          onSubmitBooking={onSubmitBooking}
        />
      )}
    </div>
  );
}
