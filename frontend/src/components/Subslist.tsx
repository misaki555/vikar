import React, { useEffect, useState } from "react";

interface Sub {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
    firstName?: string;
    lastName?: string;
    houseId?: number;
    houseName?: string;
}

export default function SubsList() {
    const [subs, setSubs] = useState<Sub[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        console.log("SubsList useEffect kører");
        const token = localStorage.getItem("token");
        console.log("Token:", token);

        fetch("/api/users", {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then((r) => {
                console.log("Response status:", r.status);
                return r.ok ? r.json() : [];
            })
            .then((data: Sub[]) => {
                console.log("Data fra API:", data);
                const onlySubs = data.filter((u) => u.role === "Substitute");
                setSubs(onlySubs);
            })
            .catch((err) => {
                console.error("Fetch fejl:", err);
                setSubs([]);
            })
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div style={placeholder}>Indlæser vikarer...</div>;
    if (subs.length === 0) return <div style={placeholder}>Ingen vikarer fundet</div>;

    return (
        <div style={tableWrapper}>
            <table style={table}>
                <thead>
                    <tr>
                        <th style={th}>Navn</th>
                        <th style={th}>Email</th>
                        <th style={th}>Hus</th>
                        <th style={th}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {subs.map((sub) => (
                        <tr key={sub.id} style={tr}>
                            <td style={td}>
                                {sub.firstName && sub.lastName
                                    ? `${sub.firstName} ${sub.lastName}`
                                    : "—"}
                            </td>
                            <td style={td}>{sub.email}</td>
                            <td style={td}>{sub.houseName ?? "—"}</td>
                            <td style={td}>
                                <span style={sub.isActive ? activeBadge : inactiveBadge}>
                                    {sub.isActive ? "Aktiv" : "Inaktiv"}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

const tableWrapper: React.CSSProperties = {
    overflowX: "auto",
    borderRadius: "10px",
    border: "1px solid #e5e7eb",
};

const table: React.CSSProperties = {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: "14px",
};

const th: React.CSSProperties = {
    textAlign: "left",
    padding: "12px 16px",
    backgroundColor: "#f9fafb",
    color: "#6b7280",
    fontWeight: 600,
    borderBottom: "1px solid #e5e7eb",
};

const tr: React.CSSProperties = {
    borderBottom: "1px solid #f3f4f6",
};

const td: React.CSSProperties = {
    padding: "12px 16px",
    color: "#111827",
};

const placeholder: React.CSSProperties = {
    height: "200px",
    backgroundColor: "#f3f4f6",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#9ca3af",
};

const activeBadge: React.CSSProperties = {
    backgroundColor: "#d1fae5",
    color: "#065f46",
    padding: "2px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
};

const inactiveBadge: React.CSSProperties = {
    backgroundColor: "#fee2e2",
    color: "#991b1b",
    padding: "2px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: 600,
};
