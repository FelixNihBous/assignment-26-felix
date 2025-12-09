'use client'; 

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, Popconfirm, App } from 'antd';
import { PlusOutlined, ReloadOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [form] = Form.useForm();

  const { message } = App.useApp();

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Major', dataIndex: 'major', key: 'major' },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <>
          <Button
            icon={<EditOutlined />}
            onClick={() => handleEdit(record)}
            style={{ marginRight: 8 }}
          >
            Edit
          </Button>
          <Popconfirm
            title="Are you sure to delete this student?"
            onConfirm={() => handleDelete(record.id)}
            okText="Yes"
            cancelText="No"
          >
            <Button icon={<DeleteOutlined />} danger>
              Delete
            </Button>
          </Popconfirm>
        </>
      ),
    },
  ];

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/students', { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to fetch students');
      const data = await response.json();
      setStudents(data);
      console.log('Student data refreshed.');
    } catch (error) {
      console.error('Fetch Error:', error);
      message.error('Failed to load student data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handlePostStudent = async (values) => {
    try {
      const response = await fetch('/api/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) throw new Error('Failed to add student');

      const newStudent = await response.json();
      setStudents(prev => [...prev, newStudent]);

      message.success(`Successfully added student: ${newStudent.name}`);
      setIsModalVisible(false);
      form.resetFields();
    } catch (error) {
      console.error('POST Error:', error);
      message.error('Error adding new student.');
    }
  };

  const handleUpdateStudent = async (values) => {
    try {
      const response = await fetch(`/api/students/${editingStudent.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(values),
      });

      if (!response.ok) throw new Error('Failed to update student');

      const updatedStudent = await response.json();
      setStudents(prev => prev.map(student => student.id === editingStudent.id ? updatedStudent : student));

      message.success(`Successfully updated student: ${updatedStudent.name}`);
      setIsModalVisible(false);
      setIsEditing(false);
      setEditingStudent(null);
      form.resetFields();
    } catch (error) {
      console.error('PUT Error:', error);
      message.error('Error updating student.');
    }
  };

  const handleEdit = (student) => {
    setIsEditing(true);
    setEditingStudent(student);
    setIsModalVisible(true);
    form.setFieldsValue(student);
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete student');

      setStudents(prev => prev.filter(student => student.id !== id));
      message.success('Student deleted successfully');
    } catch (error) {
      console.error('DELETE Error:', error);
      message.error('Error deleting student.');
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <h1>👨‍🎓 Student Management (App Router API Test)</h1>
      <div style={{ marginBottom: 16, display: 'flex', gap: 8 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalVisible(true)}
        >
          Add New Student
        </Button>
        <Button
          icon={<ReloadOutlined />}
          onClick={fetchStudents}
          loading={loading}
        >
          Refresh Data
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={students}
        rowKey="id"
        loading={loading}
        pagination={false}
        bordered
      />

      <Modal
        title={isEditing ? "Edit Student" : "Add New Student"}
        open={isModalVisible}
        onCancel={() => {
          setIsModalVisible(false);
          setIsEditing(false);
          setEditingStudent(null);
          form.resetFields();
        }}
        footer={null}
        destroyOnHidden={true}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={isEditing ? handleUpdateStudent : handlePostStudent}
          autoComplete="off"
        >
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Please input the student name!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Major"
            name="major"
            rules={[{ required: true, message: 'Please input the student major!' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" style={{ width: '100%' }}>
              {isEditing ? 'Update Student' : 'Add Student'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StudentsPage;