import React, { useState, useEffect } from "react";
import Button from "../components/Button";
import Card from "../components/Card";
import { fonts } from "../styles/theme";

// What a single user looks like when we get it from the backend
interface UserItem {
  id: string;
  email: string;
  role: string;
  isActive: boolean;
  firstName?: string;
  lastName?: string;
  houseId?: number;
  houseName?: string;
  contractHours?: number;
}

interface WorkingHourItem {
  weekDay: string;
  startWork: string;
  endWork: string;
  isOpen: boolean;
}

interface HouseItem {
  houseId: number;
  houseName: string;
  area?: string;
  children?: number;
  norm?: number;
  workingHours?: WorkingHourItem[];
}

const roleLabels: Record<string, string> = {
  "Admin": "Admin",
  "Supervisor": "Tilsynsførende",
  "Staff": "Fastansat",
  "Substitute": "Vikar",
};

// Fields for the "create house" form
interface CreateHouseForm {
  houseName: string;
  area: string;
  children: string;
  norm: string;
}

// The three tabs on the management card
type TabType = "users" | "houses";

export default function AdminHomePage() {
  const [activeTab, setActiveTab] = useState<TabType>("users");
  // User list state
  const [users, setUsers] = useState<UserItem[]>([]);
  const [houses, setHouses] = useState<HouseItem[]>([]);
  const [filterText, setFilterText] = useState("");         // what admin types in the search box
  const [sortBy, setSortBy] = useState<"name" | "role">("name");
  const [editUser, setEditUser] = useState<UserItem | null>(null);  // which user has the edit modal open
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", houseId: "", contractHours: "" });

  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email") ?? "";
  const displayName = email.split("@")[0];

  const fetchUsers = async () => {
    const res = await fetch("/api/users", { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setUsers(await res.json());
  };

  const fetchHouses = async () => {
    const res = await fetch("/api/houses", { headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setHouses(await res.json());
  };

  // Fetch users when the "Bruger" tab is opened, and always fetch houses
  // (houses are needed for the edit modal dropdown, regardless of active tab)
  useEffect(() => {
    fetch("/api/users", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(setUsers);
    fetch("/api/houses", { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.ok ? r.json() : [])
      .then(setHouses);
  }, [token]);

  // Open the edit modal and pre-fill the form with the user's current values
  const openEdit = (user: UserItem) => {
    setEditUser(user);
    setEditForm({
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      houseId: user.houseId?.toString() ?? "",
      contractHours: user.contractHours?.toString() ?? "",
    });
  };

  // Save changes to a user — sends updated name and house to the backend
  const handleUpdateUser = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editUser) return;
    await fetch(`/api/users/${editUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        houseId: editForm.houseId ? Number(editForm.houseId) : null,
        contractHours: editForm.contractHours ? Number(editForm.contractHours) : null,
      }),
    });
    setEditUser(null);   // close modal
    fetchUsers();        // refresh the list
  };

  // Delete a user — asks for confirmation first
  const handleDeleteUser = async (id: string) => {
    if (!confirm("Er du sikker på du vil slette denne bruger?")) return;
    await fetch(`/api/users/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchUsers();
  };

  // Filter by name or email, then sort by chosen column
  const filteredUsers = [...users]
    .filter(u =>
      u.email.toLowerCase().includes(filterText.toLowerCase()) ||
      (u.firstName + " " + u.lastName).toLowerCase().includes(filterText.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "role") {
        const roleOrder = a.role.localeCompare(b.role);
        return roleOrder !== 0 ? roleOrder : a.email.localeCompare(b.email);
      }
      const nameA = ((a.firstName ?? "") + " " + (a.lastName ?? "")).trim() || a.email;
      const nameB = ((b.firstName ?? "") + " " + (b.lastName ?? "")).trim() || b.email;
      return nameA.localeCompare(nameB);
    });

  // Create user form
  const [showUserForm, setShowUserForm] = useState(false);
  const [userForm, setUserForm] = useState({ firstName: "", lastName: "", email: "", role: 1, contractHours: 0 });
  const [userError, setUserError] = useState("");
  const [userMessage, setUserMessage] = useState("");

  const handleCreateUser = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setUserError("");
    setUserMessage("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(userForm),
      });
      const text = await response.text();
      let data: any = null;
      try { data = text ? JSON.parse(text) : null; } catch { data = text; }
      if (!response.ok) {
        setUserError(typeof data === "string" ? data : data?.message || `Fejl (${response.status})`);
        return;
      }
      setUserMessage("Invitation sendt til " + userForm.email);
      setUserForm({ firstName: "", lastName: "", email: "", role: 1, contractHours: 0 });
      fetchUsers();
    } catch {
      setUserError("Frontend kunne ikke kontakte backend");
    }
  };

  // House filter/sort
  const [houseFilterText, setHouseFilterText] = useState("");
  const [houseSortBy, setHouseSortBy] = useState<"name" | "area" | "children" | "norm">("name");

  const filteredHouses = [...houses]
    .filter(h =>
      h.houseName.toLowerCase().includes(houseFilterText.toLowerCase()) ||
      (h.area ?? "").toLowerCase().includes(houseFilterText.toLowerCase())
    )
    .sort((a, b) => {
      if (houseSortBy === "area") return (a.area ?? "").localeCompare(b.area ?? "");
      if (houseSortBy === "children") return (a.children ?? 0) - (b.children ?? 0);
      if (houseSortBy === "norm") return (a.norm ?? 0) - (b.norm ?? 0);
      return a.houseName.localeCompare(b.houseName);
    });

  const defaultWorkingHours = (): WorkingHourItem[] => [
    { weekDay: "Monday",    startWork: "07:00", endWork: "17:00", isOpen: true },
    { weekDay: "Tuesday",   startWork: "07:00", endWork: "17:00", isOpen: true },
    { weekDay: "Wednesday", startWork: "07:00", endWork: "17:00", isOpen: true },
    { weekDay: "Thursday",  startWork: "07:00", endWork: "17:00", isOpen: true },
    { weekDay: "Friday",    startWork: "07:00", endWork: "15:00", isOpen: true },
  ];

  const dayLabel: Record<string, string> = {
    Monday: "Mandag", Tuesday: "Tirsdag", Wednesday: "Onsdag",
    Thursday: "Torsdag", Friday: "Fredag",
  };

  // House edit
  const [editHouse, setEditHouse] = useState<HouseItem | null>(null);
  const [editHouseForm, setEditHouseForm] = useState({ houseName: "", area: "", children: "", norm: "" });

  const [editHouseWorkingHours, setEditHouseWorkingHours] = useState<WorkingHourItem[]>(defaultWorkingHours());

  const openEditHouse = (house: HouseItem) => {
    setEditHouse(house);
    setEditHouseForm({
      houseName: house.houseName,
      area: house.area ?? "",
      children: house.children?.toString() ?? "",
      norm: house.norm?.toString() ?? "",
    });
    const dayOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    setEditHouseWorkingHours(
      house.workingHours && house.workingHours.length > 0
        ? [...house.workingHours].sort((a, b) => dayOrder.indexOf(a.weekDay) - dayOrder.indexOf(b.weekDay))
        : defaultWorkingHours()
    );
  };

  const handleUpdateHouse = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editHouse) return;
    const timePattern = /^[0-2][0-9]:[0-5][0-9]$/;
    const invalidTime = editHouseWorkingHours.find(wh => wh.isOpen && (!timePattern.test(wh.startWork) || !timePattern.test(wh.endWork)));
    if (invalidTime) {
      alert(`Ugyldigt klokkeslæt for ${invalidTime.weekDay} — brug formatet HH:MM`);
      return;
    }
    await fetch(`/api/houses/${editHouse.houseId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        houseName: editHouseForm.houseName,
        area: editHouseForm.area,
        children: Number(editHouseForm.children),
        norm: Number(editHouseForm.norm),
        workingHours: editHouseWorkingHours,
      }),
    });
    setEditHouse(null);
    fetchHouses();
  };

  const handleDeleteHouse = async (id: number) => {
    if (!confirm("Er du sikker på du vil slette dette hus?")) return;
    await fetch(`/api/houses/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchHouses();
  };

  // House create form
  const [showHouseForm, setShowHouseForm] = useState(false);
  const [houseForm, setHouseForm] = useState<CreateHouseForm>({ houseName: "", area: "", children: "", norm: "" });
  const [houseWorkingHours, setHouseWorkingHours] = useState<WorkingHourItem[]>(defaultWorkingHours());
  const [houseError, setHouseError] = useState("");
  const [houseSuccess, setHouseSuccess] = useState("");

  // Create a new house and send it to the backend
  const handleCreateHouse = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHouseError("");
    setHouseSuccess("");

    const token = localStorage.getItem("token");
    try {
      const response = await fetch("/api/houses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          houseName: houseForm.houseName,
          area: houseForm.area,
          children: Number(houseForm.children),
          norm: Number(houseForm.norm),
          workingHours: houseWorkingHours,
        })
      });

      if (!response.ok) {
        setHouseError("Could not create house");
        return;
      }

      setHouseSuccess("House created!");
      setHouseForm({ houseName: "", area: "", children: "", norm: "" });
      setHouseWorkingHours(defaultWorkingHours());
      fetchHouses();
    } catch {
      setHouseError("Could not connect to server");
    }
  };

  return (
    <div style={page}>
      <div style={layout}>

        {/* HEADER — title on the left, logout button on the right */}
        <div style={header}>
          <div>
            <h1 style={title}>Admin Dashboard</h1>
            <p style={subtitle}>Hej {displayName}, velkommen til admin dashboardet!</p>
          </div>
          <div style={headerActions}>
            <Button variant="secondary" onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              window.location.href = "/";
            }}>Logout</Button>
          </div>
        </div>

        {/* STATS — three summary cards at the top*/}
        <div style={grid}>
          <Card style={statCard}>
            <p style={statTitle}>Total Bruger</p>
            <p style={statNumber}>{users.length + 1}</p>
          </Card>
          <Card style={statCard}>
            <p style={statTitle}>Huse</p>
            <p style={statNumber}>{houses.length}</p>
          </Card>
          <Card style={statCard}>
            <p style={statTitle}>Aktive Vikarer</p>
            <p style={statNumber}>{users.filter(u => u.role === "Substitute" && u.isActive).length}</p>
          </Card>
        </div>

        {/* MANAGEMENT CARD — tabbed section for users and houses */}
        <Card>
          <h2 style={sectionTitle}>Oversigt</h2>

          {/* Tab switcher */}
          <div style={tabs}>
            <div style={activeTab === "users" ? tabActive : tab}
              onClick={() => setActiveTab("users")}>Bruger</div>
            <div style={activeTab === "houses" ? tabActive : tab}
              onClick={() => setActiveTab("houses")}>Huse</div>
          </div>

          {/* USERS TAB — search, sort, table of users, edit modal */}
          {activeTab === "users" && (
            <div style={{ padding: "8px" }}>

              <div style={{ marginBottom: "12px", textAlign: "left" }}>
                <Button variant="primary" onClick={() => { setShowUserForm(!showUserForm); setUserError(""); setUserMessage(""); }}>
                  {showUserForm ? "Annuller" : "Opret bruger"}
                </Button>
              </div>

              {showUserForm && (
                <form onSubmit={handleCreateUser} style={houseForm2}>
                  <label style={label}>Fornavn</label>
                  <input style={input} value={userForm.firstName} placeholder="Fornavn"
                    onChange={e => setUserForm({ ...userForm, firstName: e.target.value })} required />
                  <label style={label}>Efternavn</label>
                  <input style={input} value={userForm.lastName} placeholder="Efternavn"
                    onChange={e => setUserForm({ ...userForm, lastName: e.target.value })} required />
                  <label style={label}>Email</label>
                  <input style={input} type="email" value={userForm.email} placeholder="Email"
                    onChange={e => setUserForm({ ...userForm, email: e.target.value })} required />
                  <label style={label}>Rolle</label>
                  <select style={input} value={userForm.role} onChange={e => setUserForm({ ...userForm, role: Number(e.target.value) })}>
                    <option value={0}>Admin</option>
                    <option value={1}>Tilsynsførende</option>
                    <option value={2}>Fastansat</option>
                    <option value={3}>Vikar</option>
                  </select>
                  {userForm.role !== 0 && (
                    <>
                      <label style={label}>Kontrakttimer</label>
                      <input style={input} type="number" min={0} value={userForm.contractHours}
                        onChange={e => setUserForm({ ...userForm, contractHours: Number(e.target.value) })} />
                    </>
                  )}
                  {userError && <p style={{ color: "red", fontSize: "14px" }}>{userError}</p>}
                  {userMessage && <p style={{ color: "green", fontSize: "14px" }}>{userMessage}</p>}
                  <Button variant="primary" type="submit">Gem</Button>
                </form>
              )}

              <div style={{ display: "flex", gap: "12px", marginBottom: "16px", marginTop: showUserForm ? "24px" : "0", flexWrap: "wrap" }}>
                <input
                  style={{ ...input, flex: 1, minWidth: "200px" }}
                  placeholder="Søg på navn eller email..."
                  value={filterText}
                  onChange={e => setFilterText(e.target.value)}
                />
                <select style={input} value={sortBy} onChange={e => setSortBy(e.target.value as "name" | "role")}>
                  <option value="name">Sorter efter navn</option>
                  <option value="role">Sorter efter rolle</option>
                </select>
              </div>

              {/* User table */}
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f3f4f6", textAlign: "left" }}>
                    <th style={th}>Navn</th>
                    <th style={th}>Email</th>
                    <th style={th}>Rolle</th>
                    <th style={th}>Hus</th>
                    <th style={th}>Kontrakttimer</th>
                    <th style={th}>Aktiv</th>
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={td}>{u.firstName} {u.lastName}</td>
                      <td style={td}>{u.email}</td>
                      <td style={td}>{roleLabels[u.role] ?? u.role}</td>
                      <td style={td}>{u.houseName ?? "—"}</td>
                      <td style={td}>{u.role === "Admin" ? "—" : (u.contractHours ?? "—")}</td>
                      <td style={td}>{u.isActive ? "Ja" : "Nej"}</td>
                      <td style={td}>
                        <button style={editBtn} onClick={() => openEdit(u)}>Rediger</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Edit modal — only shown when a user row's "Rediger" button is clicked */}
              {editUser && (
                <div style={modalOverlay}>
                  <div style={modalBox}>
                    <h3 style={{ marginBottom: "16px" }}>Rediger bruger</h3>
                    <form onSubmit={handleUpdateUser} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <label style={label}>Fornavn</label>
                      <input style={input} value={editForm.firstName} onChange={e => setEditForm({ ...editForm, firstName: e.target.value })} />
                      <label style={label}>Efternavn</label>
                      <input style={input} value={editForm.lastName} onChange={e => setEditForm({ ...editForm, lastName: e.target.value })} />

                      {editUser.role !== "Admin" && (
                        <>
                          <label style={label}>Hus</label>
                          <select style={input} value={editForm.houseId} onChange={e => setEditForm({ ...editForm, houseId: e.target.value })}>
                            <option value="">— Intet hus —</option>
                            {houses.map(h => (
                              <option key={h.houseId} value={h.houseId}>{h.houseName}</option>
                            ))}
                          </select>
                          <label style={label}>Kontrakttimer</label>
                          <input style={input} type="number" min={0} value={editForm.contractHours}
                            onChange={e => setEditForm({ ...editForm, contractHours: e.target.value })} />
                        </>
                      )}

                      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                        <Button variant="primary" type="submit">Gem</Button>
                        <Button variant="secondary" onClick={() => setEditUser(null)}>Annuller</Button>
                        {/* Delete is red and sits on the far right to avoid accidental clicks */}
                        <button style={deleteBtn} type="button" onClick={() => { handleDeleteUser(editUser.id); setEditUser(null); }}>Slet bruger</button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* HOUSES TAB */}
          {activeTab === "houses" && (
            <div style={{ padding: "8px" }}>

              <div style={{ marginBottom: "12px", textAlign: "left" }}>
                <Button variant="primary" onClick={() => setShowHouseForm(!showHouseForm)}>
                  {showHouseForm ? "Annuller" : "Opret hus"}
                </Button>
              </div>

              {showHouseForm && (
                <form onSubmit={handleCreateHouse} style={houseForm2}>
                  <label style={label}>Husnavn</label>
                  <input style={input} placeholder="Husnavn" value={houseForm.houseName}
                    onChange={e => setHouseForm({ ...houseForm, houseName: e.target.value })} required />
                  <label style={label}>By område</label>
                  <input style={input} placeholder="By område" value={houseForm.area}
                    onChange={e => setHouseForm({ ...houseForm, area: e.target.value })} required />
                  <label style={label}>Antal Børn</label>
                  <input style={input} type="number" placeholder="Antal Børn" value={houseForm.children}
                    onChange={e => setHouseForm({ ...houseForm, children: e.target.value })} required />
                  <label style={label}>Normering</label>
                  <input style={input} type="number" placeholder="Normering" value={houseForm.norm}
                    onChange={e => setHouseForm({ ...houseForm, norm: e.target.value })} required />
                  <label style={label}>Åbningstider</label>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                    <thead>
                      <tr style={{ backgroundColor: "#f3f4f6" }}>
                        <th style={{ ...th, padding: "6px 8px" }}>Dag</th>
                        <th style={{ ...th, padding: "6px 8px" }}>Åben</th>
                        <th style={{ ...th, padding: "6px 8px" }}>Start</th>
                        <th style={{ ...th, padding: "6px 8px" }}>Slut</th>
                      </tr>
                    </thead>
                    <tbody>
                      {houseWorkingHours.map((wh, i) => (
                        <tr key={wh.weekDay} style={{ borderBottom: "1px solid #e5e7eb" }}>
                          <td style={{ ...td, padding: "6px 8px" }}>{dayLabel[wh.weekDay]}</td>
                          <td style={{ ...td, padding: "6px 8px" }}>
                            <input type="checkbox" checked={wh.isOpen} onChange={e => {
                              const updated = [...houseWorkingHours];
                              updated[i] = { ...updated[i], isOpen: e.target.checked };
                              setHouseWorkingHours(updated);
                            }} />
                          </td>
                          <td style={{ ...td, padding: "6px 8px" }}>
                            <input type="text" placeholder="HH:MM" style={{ ...input, padding: "4px 6px", width: "80px" }} value={wh.startWork} onChange={e => {
                              const updated = [...houseWorkingHours];
                              updated[i] = { ...updated[i], startWork: e.target.value };
                              setHouseWorkingHours(updated);
                            }} />
                          </td>
                          <td style={{ ...td, padding: "6px 8px" }}>
                            <input type="text" placeholder="HH:MM" style={{ ...input, padding: "4px 6px", width: "80px" }} value={wh.endWork} onChange={e => {
                              const updated = [...houseWorkingHours];
                              updated[i] = { ...updated[i], endWork: e.target.value };
                              setHouseWorkingHours(updated);
                            }} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {houseError && <p style={{ color: "red", fontSize: "14px" }}>{houseError}</p>}
                  {houseSuccess && <p style={{ color: "green", fontSize: "14px" }}>{houseSuccess}</p>}
                  <Button variant="primary" type="submit">Gem</Button>
                </form>
              )}

              <div style={{ display: "flex", gap: "12px", marginBottom: "16px", marginTop: "24px", flexWrap: "wrap" }}>
                <input
                  style={{ ...input, flex: 1, minWidth: "200px" }}
                  placeholder="Søg på husnavn eller område..."
                  value={houseFilterText}
                  onChange={e => setHouseFilterText(e.target.value)}
                />
                <select style={input} value={houseSortBy} onChange={e => setHouseSortBy(e.target.value as "name" | "area" | "children" | "norm")}>
                  <option value="name">Sorter efter navn</option>
                  <option value="area">Sorter efter område</option>
                  <option value="children">Sorter efter børn</option>
                  <option value="norm">Sorter efter normering</option>
                </select>
              </div>

              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f3f4f6", textAlign: "left" }}>
                    <th style={th}>Husnavn</th>
                    <th style={th}>Område</th>
                    <th style={th}>Børn</th>
                    <th style={th}>Normering</th>
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredHouses.map(h => (
                    <tr key={h.houseId} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={td}>{h.houseName}</td>
                      <td style={td}>{h.area ?? "—"}</td>
                      <td style={td}>{h.children ?? "—"}</td>
                      <td style={td}>{h.norm ?? "—"}</td>
                      <td style={td}>
                        <button style={editBtn} onClick={() => openEditHouse(h)}>Rediger</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {editHouse && (
                <div style={modalOverlay}>
                  <div style={modalBox}>
                    <h3 style={{ marginBottom: "16px" }}>Rediger hus</h3>
                    <form onSubmit={handleUpdateHouse} noValidate style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                      <label style={label}>Husnavn</label>
                      <input style={input} value={editHouseForm.houseName}
                        onChange={e => setEditHouseForm({ ...editHouseForm, houseName: e.target.value })} required />
                      <label style={label}>Område</label>
                      <input style={input} value={editHouseForm.area}
                        onChange={e => setEditHouseForm({ ...editHouseForm, area: e.target.value })} />
                      <label style={label}>Antal Børn</label>
                      <input style={input} type="number" value={editHouseForm.children}
                        onChange={e => setEditHouseForm({ ...editHouseForm, children: e.target.value })} />
                      <label style={label}>Normering</label>
                      <input style={input} type="number" value={editHouseForm.norm}
                        onChange={e => setEditHouseForm({ ...editHouseForm, norm: e.target.value })} />
                      <label style={label}>Åbningstider</label>
                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                        <thead>
                          <tr style={{ backgroundColor: "#f3f4f6" }}>
                            <th style={{ ...th, padding: "6px 8px" }}>Dag</th>
                            <th style={{ ...th, padding: "6px 8px" }}>Åben</th>
                            <th style={{ ...th, padding: "6px 8px" }}>Start</th>
                            <th style={{ ...th, padding: "6px 8px" }}>Slut</th>
                          </tr>
                        </thead>
                        <tbody>
                          {editHouseWorkingHours.map((wh, i) => (
                            <tr key={wh.weekDay} style={{ borderBottom: "1px solid #e5e7eb" }}>
                              <td style={{ ...td, padding: "6px 8px" }}>{dayLabel[wh.weekDay]}</td>
                              <td style={{ ...td, padding: "6px 8px" }}>
                                <input type="checkbox" checked={wh.isOpen} onChange={e => {
                                  const updated = [...editHouseWorkingHours];
                                  updated[i] = { ...updated[i], isOpen: e.target.checked };
                                  setEditHouseWorkingHours(updated);
                                }} />
                              </td>
                              <td style={{ ...td, padding: "6px 8px" }}>
                                <input type="text" placeholder="HH:MM" style={{ ...input, padding: "4px 6px", width: "80px" }} value={wh.startWork} onChange={e => {
                                  const updated = [...editHouseWorkingHours];
                                  updated[i] = { ...updated[i], startWork: e.target.value };
                                  setEditHouseWorkingHours(updated);
                                }} />
                              </td>
                              <td style={{ ...td, padding: "6px 8px" }}>
                                <input type="text" placeholder="HH:MM" style={{ ...input, padding: "4px 6px", width: "80px" }} value={wh.endWork} onChange={e => {
                                  const updated = [...editHouseWorkingHours];
                                  updated[i] = { ...updated[i], endWork: e.target.value };
                                  setEditHouseWorkingHours(updated);
                                }} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
                        <Button variant="primary" type="submit">Gem</Button>
                        <Button variant="secondary" onClick={() => setEditHouse(null)}>Annuller</Button>
                        <button style={deleteBtn} type="button"
                          onClick={() => { handleDeleteHouse(editHouse.houseId); setEditHouse(null); }}>
                          Slet hus
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          )}

        </Card>

      </div>
    </div>
  );
}

const page: React.CSSProperties = {
  width: "100%",
  minHeight: "100vh",
  backgroundColor: "#e8f3ff",
  fontFamily: fonts.base,
};

const layout: React.CSSProperties = {
  width: "100%",
  maxWidth: "1400px",
  margin: "0 auto",
  padding: "40px 24px",
  display: "flex",
  flexDirection: "column",
  gap: "24px",
  boxSizing: "border-box",
};

const header: React.CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const title: React.CSSProperties = { fontSize: "32px", margin: 0 };
const subtitle: React.CSSProperties = { color: "#6b7280", marginTop: "6px" };
const headerActions: React.CSSProperties = { display: "flex", gap: "12px" };

const grid: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: "20px",
};

const statCard: React.CSSProperties = { padding: "24px", boxSizing: "border-box" };
const statTitle: React.CSSProperties = { fontSize: "14px", color: "#6b7280" };
const statNumber: React.CSSProperties = { fontSize: "42px", fontWeight: "bold", color: "#4f46e5" };
const sectionTitle: React.CSSProperties = { fontSize: "20px", marginBottom: "16px" };

const tabs: React.CSSProperties = {
  display: "flex",
  backgroundColor: "#e5e7eb",
  padding: "4px",
  borderRadius: "20px",
  gap: "4px",
  marginBottom: "16px",
  width: "fit-content",
};

const tab: React.CSSProperties = { padding: "8px 16px", borderRadius: "20px", cursor: "pointer" };
const tabActive: React.CSSProperties = { ...tab, backgroundColor: "white", fontWeight: "bold" };


const th: React.CSSProperties = {
  padding: "10px 12px",
  fontSize: "13px",
  fontWeight: "600",
  color: "#374151",
  textAlign: "center",
};

const td: React.CSSProperties = {
  padding: "10px 12px",
  fontSize: "14px",
  color: "#111827",
};

const editBtn: React.CSSProperties = {
  padding: "6px 12px",
  backgroundColor: "#4f46e5",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
};

const deleteBtn: React.CSSProperties = {
  padding: "6px 12px",
  backgroundColor: "#ef4444",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  fontSize: "13px",
  marginLeft: "auto",
};

const modalOverlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  backgroundColor: "rgba(0,0,0,0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1000,
};

const modalBox: React.CSSProperties = {
  backgroundColor: "white",
  borderRadius: "12px",
  padding: "32px",
  width: "100%",
  maxWidth: "520px",
  maxHeight: "90vh",
  overflowY: "auto",
  boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
};

const houseForm2: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  marginTop: "16px",
  maxWidth: "520px",
};

const input: React.CSSProperties = {
  padding: "10px 12px",
  border: "1px solid #d1d5db",
  borderRadius: "6px",
  fontSize: "14px",
};

const label: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#374151",
  textAlign: "left",
  alignSelf: "flex-start",
};
