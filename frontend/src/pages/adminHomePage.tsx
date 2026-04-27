import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
}

// What a house looks like — used in the dropdown when assigning a house to a user
interface HouseItem {
  houseId: number;
  houseName: string;
}

// Fields for the "create house" form
interface CreateHouseForm {
  houseName: string;
  area: string;
  children: string;
  norm: string;
}

// The three tabs on the management card
type TabType = "users" | "houses" | "roles";

export default function AdminHomePage() {
  const [activeTab, setActiveTab] = useState<TabType>("users");
  const navigate = useNavigate();

  // --- User list state ---
  const [users, setUsers] = useState<UserItem[]>([]);
  const [houses, setHouses] = useState<HouseItem[]>([]);
  const [filterText, setFilterText] = useState("");         // what admin types in the search box
  const [sortBy, setSortBy] = useState<"name" | "role">("name");
  const [editUser, setEditUser] = useState<UserItem | null>(null);  // which user has the edit modal open
  const [editForm, setEditForm] = useState({ firstName: "", lastName: "", houseId: "" });

  const token = localStorage.getItem("token");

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
    });
  };

  // Save changes to a user — sends updated name and house to the backend
  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUser) return;
    await fetch(`/api/users/${editUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        firstName: editForm.firstName,
        lastName: editForm.lastName,
        houseId: editForm.houseId ? Number(editForm.houseId) : null,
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
  const filteredUsers = users
    .filter(u =>
      u.email.toLowerCase().includes(filterText.toLowerCase()) ||
      (u.firstName + " " + u.lastName).toLowerCase().includes(filterText.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "role") return a.role.localeCompare(b.role);
      return (a.firstName ?? "").localeCompare(b.firstName ?? "");
    });

  // --- House form state ---
  const [showHouseForm, setShowHouseForm] = useState(false);
  const [houseForm, setHouseForm] = useState<CreateHouseForm>({ houseName: "", area: "", children: "", norm: "" });
  const [houseError, setHouseError] = useState("");
  const [houseSuccess, setHouseSuccess] = useState("");

  // Create a new house and send it to the backend
  const handleCreateHouse = async (e: React.FormEvent) => {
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
        })
      });

      if (!response.ok) {
        setHouseError("Could not create house");
        return;
      }

      setHouseSuccess("House created!");
      setHouseForm({ houseName: "", area: "", children: "", norm: "" });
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
            <p style={subtitle}>Manage users, houses and roles</p>
          </div>
          <div style={headerActions}>
            <Button variant="secondary" onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("role");
              window.location.href = "/";
            }}>Logout</Button>
          </div>
        </div>

        {/* STATS — three summary cards at the top, hardcoded for now */}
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

        {/* MANAGEMENT CARD — tabbed section for users, houses, roles */}
        <Card>
          <h2 style={sectionTitle}>Management</h2>

          {/* Tab switcher */}
          <div style={tabs}>
            <div style={activeTab === "users" ? tabActive : tab}
               onClick={() => setActiveTab("users")}>Bruger</div>
            <div style={activeTab === "houses" ? tabActive : tab}
              onClick={() => setActiveTab("houses")}>Huse</div>
            <div style={activeTab === "roles" ? tabActive : tab}
              onClick={() => setActiveTab("roles")}>Roller</div>
          </div>

          {/* USERS TAB — search, sort, table of users, edit modal */}
          {activeTab === "users" && (
            <div style={{ padding: "8px" }}>

              {/* Search box + sort dropdown + create button */}
              <div style={{ display: "flex", gap: "12px", marginBottom: "16px", flexWrap: "wrap" }}>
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
                <Button variant="primary" onClick={() => navigate("/opret-bruger")}>Opret bruger</Button>
              </div>

              {/* User table */}
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ backgroundColor: "#f3f4f6", textAlign: "left" }}>
                    <th style={th}>Navn</th>
                    <th style={th}>Email</th>
                    <th style={th}>Rolle</th>
                    <th style={th}>Hus</th>
                    <th style={th}>Aktiv</th>
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(u => (
                    <tr key={u.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={td}>{u.firstName} {u.lastName}</td>
                      <td style={td}>{u.email}</td>
                      <td style={td}>{u.role}</td>
                      <td style={td}>{u.houseName ?? "—"}</td>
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

                      {/* House dropdown — only Staff and Supervisor can be assigned to a house */}
                      {(editUser.role === "Staff" || editUser.role === "Supervisor") && (
                        <>
                          <label style={label}>Hus</label>
                          <select style={input} value={editForm.houseId} onChange={e => setEditForm({ ...editForm, houseId: e.target.value })}>
                            <option value="">— Intet hus —</option>
                            {houses.map(h => (
                              <option key={h.houseId} value={h.houseId}>{h.houseName}</option>
                            ))}
                          </select>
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

          {/* HOUSES TAB — toggle form to create a new house */}
          {activeTab === "houses" && (
            <div style={{ padding: "16px" }}>
              <Button variant="primary" onClick={() => setShowHouseForm(!showHouseForm)}>
                Opret hus
              </Button>

              {showHouseForm && (
                <form onSubmit={handleCreateHouse} style={houseForm2}>
                  <label style={label}>Husnavn</label>
                  <input
                    style={input}
                    placeholder="Husnavn"
                    value={houseForm.houseName}
                    onChange={e => setHouseForm({ ...houseForm, houseName: e.target.value })}
                    required
                  />
                  <label style={label}>By område</label>
                  <input
                    style={input}
                    placeholder="By område"
                    value={houseForm.area}
                    onChange={e => setHouseForm({ ...houseForm, area: e.target.value })}
                    required
                  />
                  <label style={label}>Antal Børn</label>
                  <input
                    style={input}
                    type="number"
                    placeholder="Antal Børn"
                    value={houseForm.children}
                    onChange={e => setHouseForm({ ...houseForm, children: e.target.value })}
                    required
                  />
                  <label style={label}>Normering</label>
                  <input
                    style={input}
                    type="number"
                    placeholder="Normering"
                    value={houseForm.norm}
                    onChange={e => setHouseForm({ ...houseForm, norm: e.target.value })}
                    required
                  />
                  {houseError && <p style={{ color: "red", fontSize: "14px" }}>{houseError}</p>}
                  {houseSuccess && <p style={{ color: "green", fontSize: "14px" }}>{houseSuccess}</p>}
                  <Button variant="primary" type="submit">Gem</Button>
                </form>
              )}
            </div>
          )}

          {/* ROLES TAB — not built yet */}
          {activeTab === "roles" && (
            <div style={placeholder}>
              Role management kommer her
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

const placeholder: React.CSSProperties = {
  height: "200px",
  backgroundColor: "#f3f4f6",
  borderRadius: "10px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  color: "#9ca3af",
};

const th: React.CSSProperties = {
  padding: "10px 12px",
  fontSize: "13px",
  fontWeight: "600",
  color: "#374151",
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
  maxWidth: "440px",
  boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
};

const houseForm2: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
  marginTop: "16px",
  maxWidth: "400px",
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
