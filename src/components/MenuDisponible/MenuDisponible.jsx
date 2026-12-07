import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../firebase/config.js"; // AJUSTA: ruta donde exportas tu instancia de Firestore
import "./MenuDisponible.css";

// AJUSTA: nombre exacto de la colección donde Menú del día guarda los platos
const COLECCION_MENU = "menu_dia";

const formatearPrecio = (valor) =>
  Number(valor).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });

export default function MenuDisponible({ onCambiarOrden }) {
  const [platos, setPlatos] = useState([]);
  const [orden, setOrden] = useState([]);
  const [cargando, setCargando] = useState(true);

  // 1. Leer el menú existente desde Firebase
  useEffect(() => {
    // Solo los platos marcados como disponibles
    // AJUSTA: si tu campo no se llama "disponible", cámbialo aquí
    const consulta = query(
      collection(db, COLECCION_MENU),
      where("disponible", "==", true)
    );

    const cancelar = onSnapshot(consulta, (snapshot) => {
      setPlatos(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
      setCargando(false);
    });
    return () => cancelar();
  }, []);

  // 2. Total: precio × cantidad de cada plato, sumado
  const total = orden.reduce(
    (suma, item) => suma + item.precio * item.cantidad,
    0
  );

  // 3. Avisar al padre cada vez que cambia la selección
  useEffect(() => {
    if (onCambiarOrden) onCambiarOrden(orden, total);
  }, [orden, total, onCambiarOrden]);

  // 4. Seleccionar un plato: si ya está, sube la cantidad; si no, lo agrega
  const seleccionarPlato = (plato) => {
    setOrden((prev) => {
      const existe = prev.find((item) => item.platoId === plato.id);
      if (existe) {
        return prev.map((item) =>
          item.platoId === plato.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          platoId: plato.id,
          nombre: plato.nombre,
          precio: Number(plato.precio),
          cantidad: 1,
        },
      ];
    });
  };

  // Cuántas veces se ha elegido un plato (para mostrarlo junto al botón)
  const cantidadDe = (platoId) =>
    orden.find((item) => item.platoId === platoId)?.cantidad || 0;

  if (cargando) return <p>Cargando menú...</p>;
  if (platos.length === 0) return <p>No hay platos disponibles hoy.</p>;

  return (
    <div className="menu-disponible">
      <h2>Menú disponible</h2>

      <ul className="menu-lista">
        {platos.map((plato) => (
          <li key={plato.id} className="menu-item">
            <span>
              <strong>{plato.nombre}</strong> — {formatearPrecio(plato.precio)}
            </span>
            <span>
              {cantidadDe(plato.id) > 0 && (
                <span className="menu-cantidad">
                  ×{cantidadDe(plato.id)}
                </span>
              )}
              <button
                type="button"
                className="menu-boton"
                onClick={() => seleccionarPlato(plato)}
              >
                Agregar
              </button>
            </span>
          </li>
        ))}
      </ul>

      <h3>Seleccionados</h3>
      {orden.length === 0 ? (
        <p>Todavía no has seleccionado platos.</p>
      ) : (
        <>
          <ul className="seleccion-lista">
            {orden.map((item) => (
              <li key={item.platoId} className="seleccion-item">
                <span>
                  {item.nombre} ×{item.cantidad}
                </span>
                <span>{formatearPrecio(item.precio * item.cantidad)}</span>
              </li>
            ))}
          </ul>
          <p className="seleccion-total">
            <strong>Total: {formatearPrecio(total)}</strong>
          </p>
        </>
      )}
    </div>
  );
}