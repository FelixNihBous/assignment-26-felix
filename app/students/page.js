'use client'; 

import { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message } from 'antd';
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';

const StudentsPage = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [form] = Form.useForm();

  const columns = [
    { title: 'ID', dataIndex: 'id', key: 'id', width: 80 },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    { title: 'Major', dataIndex: 'major', key: 'major' },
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
        title="Add New Student"
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={null}
        destroyOnHidden={true}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handlePostStudent}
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
              Add Student
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default StudentsPage;