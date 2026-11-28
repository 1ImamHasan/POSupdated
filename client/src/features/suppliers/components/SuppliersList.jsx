import { useNavigate } from 'react-router-dom';
import { Phone, Mail, MapPin, Edit, Trash2 } from 'lucide-react';
import { TableEmpty, TableError, TableLoading } from '@/components/ui/TableStates';
import Can from '@/components/ui/Can';
import useConfirm from '@/hooks/useConfirm';

export default function SuppliersList({ suppliers, loading, error, onDelete }) {
  const navigate = useNavigate();
  const { confirm } = useConfirm();

  if (error)   return <TableError message={error} />;
  if (loading) return <TableLoading message="Loading suppliers..." />;
  if (!suppliers || suppliers.length === 0)
    return <TableEmpty title="No suppliers found" subtitle="Add your first supplier." />;

  async function handleDelete(id, name) {
    const ok = await confirm('Delete supplier "' + name + '"?');
    if (ok) onDelete(id);
  }

  return (
    <div className="space-y-3">
      {suppliers.map(s => (
        <div key={s._id} className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-semibold text-gray-800">{s.name}</h4>
              <div className="mt-1 space-y-0.5">
                {s.phone && (
                  <p className="flex items-center gap-1 text-xs text-gray-500">
                    <Phone size={11} /> {s.phone}
                  </p>
                )}
                {s.email && (
                  <p className="flex items-center gap-1 text-xs text-gray-500">
                    <Mail size={11} /> {s.email}
                  </p>
                )}
                {s.address && (
                  <p className="flex items-center gap-1 text-xs text-gray-500">
                    <MapPin size={11} /> {s.address}
                  </p>
                )}
                {s.notes && <p className="text-xs text-gray-400 italic">{s.notes}</p>}
              </div>
            </div>
            <div className="flex gap-1.5">
              <Can permission="suppliers.edit">
                <button onClick={() => navigate('/edit-supplier/' + s._id)}
                  className="rounded-lg p-1.5 text-blue-400 hover:bg-blue-50 hover:text-blue-600 transition">
                  <Edit size={14} />
                </button>
              </Can>
              <Can permission="suppliers.delete">
                <button onClick={() => handleDelete(s._id, s.name)}
                  className="rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 transition">
                  <Trash2 size={14} />
                </button>
              </Can>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
