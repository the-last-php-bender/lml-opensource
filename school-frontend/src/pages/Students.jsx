import { useState, useEffect } from 'react'
import { studentService } from '../services/api'
import { Plus, Edit, Trash2 } from 'lucide-react'

export default function Students() {
  const [students, setStudents] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ first_name: '', last_name: '', email: '', phone: '' })

  useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    try {
      const { data } = await studentService.getAll()
      setStudents(data)
    } catch (err) {
      console.error('Failed to fetch students')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await studentService.create(formData)
      setShowForm(false)
      setFormData({ first_name: '', last_name: '', email: '', phone: '' })
      fetchStudents()
    } catch (err) {
      console.error('Failed to create student')
    }
  }

  const handleDelete = async (id) => {
    if (confirm('Are you sure?')) {
      try {
        await studentService.delete(id)
        fetchStudents()
      } catch (err) {
        console.error('Failed to delete student')
      }
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Students</h1>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded">
            <Plus size={20} /> Add Student
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-lg font-bold mb-4">New Student</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <input placeholder="First Name" value={formData.first_name} onChange={(e) => setFormData({...formData, first_name: e.target.value})} className="border p-2 rounded" required />
              <input placeholder="Last Name" value={formData.last_name} onChange={(e) => setFormData({...formData, last_name: e.target.value})} className="border p-2 rounded" required />
              <input placeholder="Email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="border p-2 rounded" required />
              <input placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="border p-2 rounded" />
              <button type="submit" className="col-span-2 bg-green-600 text-white p-2 rounded">Save</button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">ID</th>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Phone</th>
                <th className="px-6 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((student) => (
                <tr key={student.id} className="border-t">
                  <td className="px-6 py-4">{student.id}</td>
                  <td className="px-6 py-4">{student.first_name} {student.last_name}</td>
                  <td className="px-6 py-4">{student.email}</td>
                  <td className="px-6 py-4">{student.phone}</td>
                  <td className="px-6 py-4 flex gap-2">
                    <button className="text-blue-600"><Edit size={18} /></button>
                    <button onClick={() => handleDelete(student.id)} className="text-red-600"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}