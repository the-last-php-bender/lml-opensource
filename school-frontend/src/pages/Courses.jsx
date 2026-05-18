import { useState, useEffect } from 'react'
import { courseService } from '../services/api'
import { Plus } from 'lucide-react'

export default function Courses() {
  const [courses, setCourses] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({ name: '', code: '', description: '', credits: 3 })

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      const { data } = await courseService.getAll()
      setCourses(data)
    } catch (err) {
      console.error('Failed to fetch courses')
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      await courseService.create(formData)
      setShowForm(false)
      setFormData({ name: '', code: '', description: '', credits: 3 })
      fetchCourses()
    } catch (err) {
      console.error('Failed to create course')
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Courses</h1>
          <button onClick={() => setShowForm(!showForm)} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded">
            <Plus size={20} /> Add Course
          </button>
        </div>

        {showForm && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-lg font-bold mb-4">New Course</h2>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
              <input placeholder="Course Name" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="border p-2 rounded" required />
              <input placeholder="Course Code" value={formData.code} onChange={(e) => setFormData({...formData, code: e.target.value})} className="border p-2 rounded" required />
              <input placeholder="Description" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="border p-2 rounded" />
              <input placeholder="Credits" type="number" value={formData.credits} onChange={(e) => setFormData({...formData, credits: e.target.value})} className="border p-2 rounded" />
              <button type="submit" className="col-span-2 bg-green-600 text-white p-2 rounded">Save</button>
            </form>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {courses.map((course) => (
            <div key={course.id} className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-bold">{course.name}</h3>
              <p className="text-gray-500">{course.code}</p>
              <p className="mt-2">{course.description}</p>
              <p className="mt-4 text-sm text-gray-600">Credits: {course.credits}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}