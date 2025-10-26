import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-routing-machine';

// Fix default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// RoutingControl (as in your post)
const RoutingControl = ({ userPos, destination, onRouteFound }) => { /* ...your code unchanged... */ };

// --- START: Browse Component ---
const Browse = () => {
  const [showMap, setShowMap] = useState(true);
  const [userLocation, setUserLocation] = useState(null);
  const [routeDestination, setRouteDestination] = useState(null);
  const [routeInfo, setRouteInfo] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);

  // >>>> EMERGENCY & VERIFIED: Food Listing with New Fields <<<<
  const foodItems = [
    {
      id: 1,
      title: 'Fresh Biryani',
      lat: 12.9716, lng: 77.5946, distance: 0.8,
      donor: { name: 'Ramesh K.', type: 'donor' },
      quantity: '2-3 servings', expires: '2 hours',
      tags: ['Vegetarian', 'Spicy', 'Indian'],
      description: 'Delicious vegetable biryani with raita'
    },
    {
      id: 2,
      title: 'Hospital Urgent Need',
      lat: 12.9729, lng: 77.5972, distance: 1.0,
      contact: 'Red Cross',
      type: 'receiver', requests: 10,
      tags: ['Emergency', 'Medical', 'Critical'],
      description: 'ICU needs immediate food supplies!',
      emergency: true,
      verified: true
    },
    {
      id: 3,
      title: 'Community Kitchen',
      lat: 12.9696, lng: 77.5926, distance: 0.9,
      contact: 'Priya S.',
      type: 'receiver', requests: 3,
      tags: ['Accepts All', 'NGO'],
      description: 'Distributes food to those in need',
      verified: true
    },
    // ...more items below as needed
  ];

  // Emergency notification simulated handler
  const handleVolunteerNotify = (item) => {
    alert(`🚨 Emergency Notification!\nAll volunteers near ${item.title} (${item.distance}km) have been notified by Push/SMS/Email.\n\nContact: ${item.contact || item.donor?.name}`);
  };

  // Helper
  const getMarkerIcon = (item) => {
    const color = item.type === 'donor' ? '#4CAF50' : '#21808D';
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div style="
          width: 40px;
          height: 40px;
          background: ${color};
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.3);
          border: 3px solid white;
        ">
          ${item.type === 'donor' ? '🍽️' : '📥'}
        </div>
      `,
      iconSize: [40, 40],
      iconAnchor: [20, 40]
    });
  };

  // Reusable user (your location) icon
  const userIcon = L.divIcon({
    className: 'user-marker',
    html: `
      <div style="
        width: 50px;
        height: 50px;
        background: #FF9800;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        border: 4px solid white;
        animation: pulse 2s infinite;
      ">
        📍
      </div>
    `,
    iconSize: [50, 50],
    iconAnchor: [25, 50]
  });

  // "Locate me" button handler
  const handleLocateMe = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          alert('✅ Location found!\n\nClick "Get Directions" on any donor marker to see the route.');
        },
        () => {
          alert('❌ Unable to get your location.\n\nPlease enable location services.');
        }
      );
    }
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div style={{ flex: 1, position: "relative" }}>
        <MapContainer
          center={[12.9716, 77.5946]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {foodItems.map(item => (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={getMarkerIcon(item)}
              eventHandlers={{ click: () => setSelectedLocation(item) }}
            >
              <Popup maxWidth={340}>
                <div style={{padding: 8}}>
                  <div style={{fontWeight: 600, fontSize: 16, color: '#134252', marginBottom: 2}}>
                    {item.title}
                    {item.verified && <span title="Verified NGO" style={{color:'#2186eb', fontSize: 18, marginLeft: 6}}>✔️</span>}
                    {item.emergency && <span style={{background:'#e53935',color:'white',padding:'2px 8px',borderRadius:8,fontSize:11,marginLeft:6}}>🚨 Emergency</span>}
                  </div>
                  <div style={{fontSize:13}}>{item.type === 'donor'
                    ? <>👤 {item.donor.name}</>
                    : <>🏢 {item.contact}</>}</div>
                  <div style={{fontSize:13}}>📍 {item.distance} km away</div>
                  {item.type === 'donor'
                    ? (<>
                        <div style={{fontSize:13}}>📦 {item.quantity}</div>
                        <div style={{fontSize:13}}>⏰ {item.expires}</div>
                      </>)
                    : (<div style={{fontSize:13}}>📋 {item.requests} active requests</div>)
                  }
                  <div style={{display: 'flex', gap: 6, margin: '8px 0', flexWrap: 'wrap'}}>
                    {item.tags.map(tag =>
                      <span key={tag}
                            style={{padding:'3px 8px',background:'rgba(33,128,141,0.1)',color:'#21808D',borderRadius:10,fontSize:11,fontWeight:500}}>
                        {tag}
                      </span>
                    )}
                  </div>
                  <button style={{width:'100%',padding:8,background:'#21808D',color:'white',border:'none',borderRadius:6,fontSize:13,fontWeight:500,marginBottom:4}} onClick={()=>alert('Coming soon!')}>
                    {item.type==='donor'?'Request Food':'View Details'}
                  </button>
                  {item.type==='donor' && <button style={{width:'100%',padding:8,background:'#4CAF50',color:'white',border:'none',borderRadius:6,fontSize:13,fontWeight:500,marginBottom:4}} onClick={()=>setRouteDestination(item)}>🧭 Get Directions</button>}
                  {item.emergency && <button style={{width:'100%',padding:8,background:'#e53935',color:'white',border:'none',borderRadius:6,fontSize:13,fontWeight:500}} onClick={()=>handleVolunteerNotify(item)}>
                    🚨 Notify Volunteers
                  </button>}
                </div>
              </Popup>
            </Marker>
          ))}

          {/* User location marker */}
          {userLocation &&
            <Marker position={[userLocation.lat, userLocation.lng]} icon={userIcon}>
              <Popup><b>📍 You are here!</b></Popup>
            </Marker>
          }

          {/* Routing control */}
          {routeDestination && userLocation && (
            <RoutingControl 
              userPos={userLocation}
              destination={routeDestination}
              onRouteFound={(info) => setRouteInfo(info)}
            />
          )}
        </MapContainer>

        {/* Locate Me Button */}
        <button
          style={{
            position: 'absolute', bottom: 24, right: 24,
            width: 56, height: 56, borderRadius: '50%', background: 'white',
            border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            cursor: 'pointer', fontSize: 24, zIndex: 1000
          }}
          onClick={handleLocateMe}
          title="Find my location"
        >
          📍
        </button>

        {/* Directions Info Panel */}
        {routeInfo && (
          <div style={{
            position: 'absolute', bottom: 100, left: 24, background: 'white', padding: '16px 20px',
            borderRadius: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.2)', zIndex: 1001, maxWidth: 300
          }}>
            <div style={{
              fontSize: 16, fontWeight: 600, marginBottom: 12,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center'
            }}>
              <span>🗺️ Directions</span>
              <span style={{cursor:'pointer',fontSize:18,color:'#626C71'}} onClick={()=>{setRouteDestination(null);setRouteInfo(null);}}>✕</span>
            </div>
            <div style={{fontSize:13, marginBottom: 6}}>📍 To: {routeDestination.title}</div>
            <div style={{fontSize:13, marginBottom: 6}}>📏 Distance: {routeInfo.distance} km</div>
            <div style={{fontSize:13, marginBottom: 6}}>⏱️ Time: {routeInfo.time} min</div>
            <div style={{fontSize:12, color:'#4CAF50', marginTop:12, paddingTop:12, borderTop:'1px solid #e0e0e0'}}>💡 Follow the green route on the map</div>
          </div>
        )}
      </div>
      {/* Sidebar */}
      <div style={{
        width: '350px', background: 'white', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
        overflow: 'hidden', display: 'flex', flexDirection: 'column'
      }}>
        <div style={{padding:20, background:'#f9f9f9', borderBottom:'1px solid #e0e0e0'}}>
          <div style={{fontSize:18, fontWeight:600, marginBottom:4}}>Food Locations</div>
          <div style={{fontSize:14, color:'#626C71'}}>Click markers to view details</div>
        </div>
        <div style={{padding:'16px 20px', background:'white', borderBottom:'1px solid #e0e0e0'}}>
          <div style={{fontSize:14,fontWeight:600,marginBottom:12, color:'#134252'}}>Legend</div>
          <div style={{display:'flex',flexDirection:'column',gap:8}}>
            <div style={{display:'flex',alignItems:'center',gap:10, fontSize:13}}><div style={{background:'#4CAF50',color:'white',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center'}}>🍽️</div>Food Available (Donor)</div>
            <div style={{display:'flex',alignItems:'center',gap:10, fontSize:13}}><div style={{background:'#21808D',color:'white',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center'}}>📥</div>Receiver</div>
            <div style={{display:'flex',alignItems:'center',gap:10, fontSize:13}}><div style={{background:'#FF9800',color:'white',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center'}}>📍</div>Your Location</div>
            <div style={{display:'flex',alignItems:'center',gap:10, fontSize:13}}><div style={{background:'#e53935',color:'white',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center'}}>🚨</div>Emergency</div>
            <div style={{display:'flex',alignItems:'center',gap:10, fontSize:13}}><div style={{background:'#2186eb',color:'white',borderRadius:'50%',width:24,height:24,display:'flex',alignItems:'center',justifyContent:'center'}}>✔️</div>Verified NGO/Group</div>
          </div>
        </div>
        {/* Sidebar cards */}
        <div style={{padding:'12px',overflow:'auto',flex:1}}>
          {foodItems.map(item => (
            <div
              key={item.id}
              style={{
                background: 'white', border: '1px solid #e0e0e0', borderRadius: '12px',
                padding: '16px', marginBottom: '12px', cursor: 'pointer',
                ...(selectedLocation?.id === item.id ? {borderColor:'#21808D',background:'rgba(33,128,141,0.05)'} : {})
              }}
              onClick={() => setSelectedLocation(item)}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 12,marginBottom: 12}}>
                <div style={{background: item.type === 'donor' ? '#4CAF50' : '#21808D', color: 'white', width:32,height:32,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',fontSize:16}}>{item.type === 'donor' ? '🍽️' : '📥'}</div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 15, fontWeight: 600, color: '#134252', marginBottom: 2}}>
                    {item.title}
                    {item.verified && <span title="Verified NGO" style={{color:'#2186eb',fontSize:18,marginLeft:6}}>✔️</span>}
                    {item.emergency && <span style={{background:'#e53935',color:'white',padding:'2px 8px',borderRadius:8,fontSize:11,marginLeft:6}}>🚨 Emergency</span>}
                  </div>
                  <div style={{fontSize:12,color:'#626C71'}}>{item.type==='donor'
                      ? <>Donor: {item.donor.name}</>
                      : <>Receiver: {item.contact}</>
                  }</div>
                </div>
                <div style={{padding: '4px 10px', background: 'rgba(76, 175, 80, 0.1)', color: '#4CAF50', borderRadius: '12px', fontSize: '12px', fontWeight: '600'}}>{item.distance} km</div>
              </div>
              <div style={{display:'flex',flexDirection:'column',gap:6,fontSize:13,color:'#626C71'}}>
                {item.type==='donor'
                  ? (<><div>📦 {item.quantity}</div><div>⏰ Expires in {item.expires}</div></>)
                  : (<div>📋 {item.requests} active requests</div>)
                }
                <div style={{marginTop: 4}}>
                  {item.tags.map(tag =>
                    <span key={tag} style={{padding:'2px 8px',background:'rgba(33,128,141,0.1)',borderRadius:8,fontSize:11,marginRight:4}}>{tag}</span>
                  )}
                </div>
              </div>
              {(item.emergency)
                ? <button
                    style={{width:'100%',marginTop:12,padding:8,background:'#e53935',color:'white',border:'none',borderRadius:8,fontSize:14,fontWeight:500,animation:'pulse-red 1s infinite alternate'}}
                    onClick={e => { e.stopPropagation(); handleVolunteerNotify(item); }}
                  >🚨 Notify Volunteers</button>
                : <button style={{width:'100%',marginTop:12,padding:8,background:'#21808D',color:'white',border:'none',borderRadius:8,fontSize:14,fontWeight:500}}>
                    {item.type==='donor'?'🎯 Request Food':'👁️ View Details'}
                  </button>
              }
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Browse;
