import React, { createContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const MyContext = createContext();

export const MyContextProvider = ({ children }) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL;

  axios.defaults.baseURL = backendUrl;
  axios.defaults.withCredentials = true;

  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState(null);

  const [customerLoading, setCustomerLoading] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);

  const [roleLoading, setRoleLoading] = useState(false);
  const [roles, setRoles] = useState([]);
  const [totalRoles, setTotalRoles] = useState(0);

  const [departmentLoading, setDepartmentLoading] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [totalDepartments, setTotalDepartments] = useState(0);

  const [userLoading, setUserLoading] = useState(false);
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);

  const [clientLoading, setClientLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [totalClients, setTotalClients] = useState(0);

  const [projectLoading, setProjectLoading] = useState(false);
  const [projects, setProjects] = useState([]);
  const [totalProjects, setTotalProjects] = useState(0);

  // Task
  const [taskLoading, setTaskLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [totalTasks, setTotalTasks] = useState(0);

  const [taskCommentLoading, setTaskCommentLoading] = useState(false);
  const [taskComments, setTaskComments] = useState([]);
  // const [totalTaskComments, setTotalTaskComments] = useState(0);

  // Resource
  const [resourceLoading, setResourceLoading] = useState(false);
  const [resources, setResources] = useState([]);
  const [totalResources, setTotalResources] = useState(0);

  // Resource Booking
  const [resourceBookingLoading, setResourceBookingLoading] = useState(false);
  const [resourceBookings, setResourceBookings] = useState([]);
  const [totalResourceBookings, setTotalResourceBookings] = useState(0);

  // Credentials
  const [credentialLoading, setCredentialLoading] = useState(false);
  const [credentials, setCredentials] = useState([]);
  const [totalCredentials, setTotalCredentials] = useState(0);

  // Login
  const login = async (email, password) => {
    try {
      setAuthLoading(true);

      await axios.post('/api/user/admin/login', { email, password });

      await getProfile();

      toast.success('Login successful');
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Login failed');
      throw error;
    } finally {
      setAuthLoading(false);
    }
  };

  // Get Logged User
  const getProfile = async () => {
    try {
      const { data } = await axios.get('/api/user/admin/profile');

      if (data.success) {
        setUser(data.data);
      }
    } catch (error) {
      setUser(null);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await axios.post('/api/user/admin/logout');
    } catch { }

    setUser(null);
  };

  useEffect(() => {
    const init = async () => {
      try {
        await getProfile();
      } finally {
        setAuthLoading(false);
      }
    };

    init();
  }, []);

  // Create Customer
  const createCustomer = async (formData) => {
    try {
      setCustomerLoading(true);

      const { data } = await axios.post("/api/customer/admin/create", formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create customer");
      throw error;
    } finally {
      setCustomerLoading(false);
    }
  };

  // Get Customers
  const getCustomers = async (params = {}) => {
    try {
      setCustomerLoading(true);

      const { data } = await axios.get("/api/customer/admin/list", {
        params,
      });

      if (data.success) {
        setCustomers(data.data);
        setTotalCustomers(data.total);
      }

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch customers");
      throw error;
    } finally {
      setCustomerLoading(false);
    }
  };

  // Update Customer
  const updateCustomer = async (customerId, formData) => {
    try {
      setCustomerLoading(true);

      const { data } = await axios.put(
        `/api/customer/admin/details/${customerId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
      throw error;
    } finally {
      setCustomerLoading(false);
    }
  };

  // Delete Customer
  const deleteCustomer = async (customerId) => {
    try {
      setCustomerLoading(true);

      const { data } = await axios.delete(
        `/api/customer/admin/details/${customerId}`
      );

      toast.success(data.message);

      setCustomers((prev) => prev.filter((c) => c._id !== customerId));

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      setCustomerLoading(false);
    }
  };

  // Create Role
  const createRole = async (formData) => {
    try {
      setRoleLoading(true);

      const { data } = await axios.post("/api/role/admin/create", formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create role");
      throw error;
    } finally {
      setRoleLoading(false);
    }
  };

  // Get Roles
  const getRoles = async (params = {}) => {
    try {
      setRoleLoading(true);

      const { data } = await axios.get("/api/role/admin/list", {
        params,
      });

      if (data.success) {
        setRoles(data.data);
        setTotalRoles(data.total);
      }

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch roles");
      throw error;
    } finally {
      setRoleLoading(false);
    }
  };

  // Update Role
  const updateRole = async (roleId, formData) => {
    try {
      setRoleLoading(true);

      const { data } = await axios.put(
        `/api/role/admin/details/${roleId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
      throw error;
    } finally {
      setRoleLoading(false);
    }
  };

  // Delete role
  const deleteRole = async (roleId) => {
    try {
      setRoleLoading(true);

      const { data } = await axios.delete(`/api/role/admin/details/${roleId}`);

      toast.success(data.message);

      setRoles((prev) => prev.filter((r) => r._id !== roleId));

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      setRoleLoading(false);
    }
  };

  // Create User
  const createUser = async (formData) => {
    try {
      setUserLoading(true);

      const { data } = await axios.post('/api/user/admin/create', formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to create user');
      throw error;
    } finally {
      setUserLoading(false);
    }
  };

  // Get Users
  const getUsers = async (params = {}) => {
    try {
      setUserLoading(true);

      const { data } = await axios.get('/api/user/admin/list', {
        params,
      });

      if (data.success) {
        setUsers(data.data);
        setTotalUsers(data.total);
      }

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to fetch users');
      throw error;
    } finally {
      setUserLoading(false);
    }
  };

  // Update User
  const updateUser = async (userId, formData) => {
    try {
      setUserLoading(true);

      const { data } = await axios.put(`/api/user/admin/details/${userId}`, formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Update failed');
      throw error;
    } finally {
      setUserLoading(false);
    }
  };

  // Delete User
  const deleteUser = async (userId) => {
    try {
      setUserLoading(true);

      const { data } = await axios.delete(`/api/user/admin/details/${userId}`);

      toast.success(data.message);

      setUsers((prev) => prev.filter((u) => u._id !== userId));

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Delete failed');
      throw error;
    } finally {
      setUserLoading(false);
    }
  };

  // Restore User
  const restoreUser = async (userId) => {
    try {
      setUserLoading(true);

      const { data } = await axios.patch(`/api/user/admin/restore/${userId}`);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Restore failed");
      throw error;
    } finally {
      setUserLoading(false);
    }
  };

  // Create Client
  const createClient = async (formData) => {
    try {
      setClientLoading(true);

      const { data } = await axios.post("/api/client/admin/create", formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create client");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Get Clients
  const getClients = async (params = {}) => {
    try {
      setClientLoading(true);

      const { data } = await axios.get("/api/client/admin/list", {
        params,
      });

      if (data.success) {
        setClients(data.data);
        setTotalClients(data.total);
      }

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch clients");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Update Client
  const updateClient = async (clientId, formData) => {
    try {
      setClientLoading(true);

      const { data } = await axios.put(
        `/api/client/admin/details/${clientId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Delete Client
  const deleteClient = async (clientId) => {
    try {
      setClientLoading(true);

      const { data } = await axios.delete(
        `/api/client/admin/details/${clientId}`
      );

      toast.success(data.message);

      setClients((prev) =>
        prev.filter((client) => client._id !== clientId)
      );

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Restore Client
  const restoreClient = async (clientId) => {
    try {
      setClientLoading(true);

      const { data } = await axios.patch(
        `/api/client/admin/restore/${clientId}`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Restore failed");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Purge All Deleted Clients
  const purgeDeletedClients = async () => {
    try {
      setClientLoading(true);

      const { data } = await axios.delete(
        `/api/client/admin/purge-deleted`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Purge failed");
      throw error;
    } finally {
      setClientLoading(false);
    }
  };

  // Create Project
  const createProject = async (formData) => {
    try {
      setProjectLoading(true);

      const { data } = await axios.post("/api/project/admin/create", formData);

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create project");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Get Projects
  const getProjects = async (params = {}) => {
    try {
      setProjectLoading(true);

      const { data } = await axios.get("/api/project/admin/list", {
        params,
      });

      if (data.success) {
        setProjects(data.data);
        setTotalProjects(data.total);
      }

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch projects");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Update Project
  const updateProject = async (projectId, formData) => {
    try {
      setProjectLoading(true);

      const { data } = await axios.put(
        `/api/project/admin/details/${projectId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Update failed");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Delete Project
  const deleteProject = async (projectId) => {
    try {
      setProjectLoading(true);

      const { data } = await axios.delete(
        `/api/project/admin/details/${projectId}`
      );

      toast.success(data.message);

      setProjects((prev) =>
        prev.filter((project) => project._id !== projectId)
      );

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Delete failed");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Restore Project
  const restoreProject = async (projectId) => {
    try {
      setProjectLoading(true);

      const { data } = await axios.patch(
        `/api/project/admin/restore/${projectId}`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Restore failed");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Purge All Deleted Projects
  const purgeDeletedProjects = async () => {
    try {
      setProjectLoading(true);

      const { data } = await axios.delete(
        `/api/project/admin/purge-deleted`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Purge failed");
      throw error;
    } finally {
      setProjectLoading(false);
    }
  };

  // Create Task
  const createTask = async (formData) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.post(
        "/api/task/admin/create",
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to create task"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Get Tasks
  const getTasks = async (params = {}) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.get(
        "/api/task/admin/list",
        {
          params,
        }
      );

      if (data.success) {
        setTasks(data.data);
        setTotalTasks(data.totalTasks);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch tasks"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Update Task
  const updateTask = async (taskId, formData) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.put(
        `/api/task/admin/details/${taskId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Update failed"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Update Task Status
  const updateTaskStatus = async (
    taskId,
    formData
  ) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.patch(
        `/api/task/admin/status/${taskId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Status update failed"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Delete Task
  const deleteTask = async (taskId) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.delete(
        `/api/task/admin/details/${taskId}`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Delete failed"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Restore Task
  const restoreTask = async (taskId) => {
    try {
      setTaskLoading(true);

      const { data } = await axios.patch(
        `/api/task/admin/restore/${taskId}`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Restore failed"
      );
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Purge All Deleted Tasks
  const purgeDeletedTasks = async () => {
    try {
      setTaskLoading(true);

      const { data } = await axios.delete(
        `/api/task/admin/purge-deleted`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(error?.response?.data?.message || "Purge failed");
      throw error;
    } finally {
      setTaskLoading(false);
    }
  };

  // Create Task Comment
  const createTaskComment = async (taskId, formData) => {
    try {
      setTaskCommentLoading(true);

      const { data } = await axios.post(
        `/api/task-comment/admin/create/${taskId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to create comment"
      );
      throw error;
    } finally {
      setTaskCommentLoading(false);
    }
  };

  // Get Task Comments
  const getTaskComments = async (taskId) => {
    try {
      setTaskCommentLoading(true);

      const { data } = await axios.get(
        `/api/task-comment/admin/list/${taskId}`
      );

      if (data.success) {
        setTaskComments(data.data);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch comments"
      );
      throw error;
    } finally {
      setTaskCommentLoading(false);
    }
  };

  // Update Task Comment
  const updateTaskComment = async (commentId, formData) => {
    try {
      setTaskCommentLoading(true);

      const { data } = await axios.put(
        `/api/task-comment/admin/details/${commentId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update comment"
      );
      throw error;
    } finally {
      setTaskCommentLoading(false);
    }
  };

  // Delete Task Comment
  const deleteTaskComment = async (commentId) => {
    try {
      setTaskCommentLoading(true);

      const { data } = await axios.delete(
        `/api/task-comment/admin/details/${commentId}`
      );

      toast.success(data.message);

      setTaskComments((prev) =>
        prev.filter((comment) => comment._id !== commentId)
      );

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to delete comment"
      );
      throw error;
    } finally {
      setTaskCommentLoading(false);
    }
  };

  // Create Resource
  const createResource = async (formData) => {
    try {
      setResourceLoading(true);

      const { data } = await axios.post(
        "/api/resource/admin/create",
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to create resource"
      );
      throw error;
    } finally {
      setResourceLoading(false);
    }
  };

  // Get Resources
  const getResources = async (params = {}) => {
    try {
      setResourceLoading(true);

      const { data } = await axios.get(
        "/api/resource/admin/list",
        {
          params,
        }
      );

      if (data.success) {
        setResources(data.data);
        setTotalResources(data.totalResources);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch resources"
      );
      throw error;
    } finally {
      setResourceLoading(false);
    }
  };

  // Update Resource
  const updateResource = async (resourceId, formData) => {
    try {
      setResourceLoading(true);

      const { data } = await axios.put(
        `/api/resource/admin/details/${resourceId}`,
        formData
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Update failed"
      );
      throw error;
    } finally {
      setResourceLoading(false);
    }
  };

  // Delete Resource
  const deleteResource = async (resourceId) => {
    try {
      setResourceLoading(true);

      const { data } = await axios.delete(
        `/api/resource/admin/details/${resourceId}`
      );

      toast.success(data.message);

      setResources((prev) =>
        prev.filter((item) => item._id !== resourceId)
      );

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Delete failed"
      );
      throw error;
    } finally {
      setResourceLoading(false);
    }
  };

  // Restore Resource
  const restoreResource = async (resourceId) => {
    try {
      setResourceLoading(true);

      const { data } = await axios.patch(
        `/api/resource/admin/restore/${resourceId}`
      );

      toast.success(data.message);

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Restore failed"
      );
      throw error;
    } finally {
      setResourceLoading(false);
    }
  };

  // Create Resource Booking
  const createResourceBooking = async (formData) => {
    try {
      setResourceBookingLoading(true);

      const { data } = await axios.post(
        "/api/resource-booking/admin/create",
        formData
      );

      toast.success(data.message);
      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to create booking"
      );
      throw error;
    } finally {
      setResourceBookingLoading(false);
    }
  };

  // Get Resource Bookings
  const getResourceBookings = async (params = {}) => {
    try {
      setResourceBookingLoading(true);

      const { data } = await axios.get(
        "/api/resource-booking/admin/list",
        { params }
      );

      if (data.success) {
        setResourceBookings(data.data);
        setTotalResourceBookings(data.total);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch bookings"
      );
      throw error;
    } finally {
      setResourceBookingLoading(false);
    }
  };

  // Update Booking
  const updateResourceBooking = async (
    bookingId,
    formData
  ) => {
    try {
      setResourceBookingLoading(true);

      const { data } = await axios.put(
        `/api/resource-booking/admin/details/${bookingId}`,
        formData
      );

      toast.success(data.message);
      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Update failed"
      );
      throw error;
    } finally {
      setResourceBookingLoading(false);
    }
  };

  // Delete Booking
  const deleteResourceBooking = async (bookingId) => {
    try {
      setResourceBookingLoading(true);

      const { data } = await axios.delete(
        `/api/resource-booking/admin/details/${bookingId}`
      );

      toast.success(data.message);

      setResourceBookings((prev) =>
        prev.filter((item) => item._id !== bookingId)
      );

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Delete failed"
      );
      throw error;
    } finally {
      setResourceBookingLoading(false);
    }
  };

  const buildAdminCredentialBody = (payload = {}) => {
    const { envFileUpload, ...rest } = payload;
    if (!envFileUpload) return rest;

    const fd = new FormData();
    const jsonKeys = new Set(["general", "development"]);
    Object.entries(rest).forEach(([key, value]) => {
      if (value === undefined || value === null) return;
      if (jsonKeys.has(key)) {
        fd.append(key, JSON.stringify(value));
      } else {
        fd.append(key, String(value));
      }
    });
    fd.append("envFile", envFileUpload);
    return fd;
  };

  // Create Credentials
  const createCredential = async (payload) => {
    try {
      setCredentialLoading(true);

      const { data } = await axios.post(
        "/api/credential/admin/create",
        buildAdminCredentialBody(payload)
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to create credential"
      );
      throw error;
    } finally {
      setCredentialLoading(false);
    }
  };

  // Get Credentials
  const getCredentials = async (params = {}) => {
    try {
      setCredentialLoading(true);

      const { data } = await axios.get(
        "/api/credential/admin/list",
        { params }
      );

      if (data.success) {
        setCredentials(data.data);
        setTotalCredentials(data.total);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch credentials"
      );
      throw error;
    } finally {
      setCredentialLoading(false);
    }
  };

  // Get Single Credential
  const getCredentialById = async (id) => {
    try {
      const { data } = await axios.get(`/api/credential/admin/details/${id}`);
      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to fetch credential details"
      );
      throw error;
    }
  };

  // Update Credentials
  const updateCredential = async (id, payload) => {
    try {
      setCredentialLoading(true);

      const { data } = await axios.put(
        `/api/credential/admin/details/${id}`,
        buildAdminCredentialBody(payload)
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to update credential"
      );
      throw error;
    } finally {
      setCredentialLoading(false);
    }
  };

  // Delete Credentials
  const deleteCredential = async (id) => {
    try {
      setCredentialLoading(true);

      const { data } = await axios.delete(
        `/api/credential/admin/details/${id}`
      );

      if (data.success) {
        toast.success(data.message);
      }

      return data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to delete credential"
      );
      throw error;
    } finally {
      setCredentialLoading(false);
    }
  };

  // Download .env file
  const downloadCredentialEnvFile = async (id, fileName = ".env") => {
    try {
      const response = await axios.get(`/api/credential/admin/env-download/${id}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName || ".env");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
        "Failed to download .env file"
      );
      throw error;
    }
  };

  const value = {
    backendUrl,

    // Auth
    user,
    authLoading,
    login,
    logout,
    getProfile,

    // Customers
    customerLoading,
    customers,
    totalCustomers,
    createCustomer,
    getCustomers,
    updateCustomer,
    deleteCustomer,

    // Roles
    roleLoading,
    roles,
    totalRoles,
    createRole,
    getRoles,
    updateRole,
    deleteRole,

    // Department
    departmentLoading,
    departments,
    totalDepartments,
    // createDepartment,
    // getDepartments,
    // updateDepartment,
    // deleteDepartment,

    // Users
    userLoading,
    users,
    totalUsers,
    createUser,
    getUsers,
    updateUser,
    deleteUser,
    restoreUser,

    // Clients
    clientLoading,
    clients,
    totalClients,
    createClient,
    getClients,
    updateClient,
    deleteClient,
    restoreClient,
    purgeDeletedClients,

    // Projects
    projectLoading,
    projects,
    totalProjects,
    createProject,
    getProjects,
    updateProject,
    deleteProject,
    restoreProject,
    purgeDeletedProjects,

    // Tasks
    taskLoading,
    tasks,
    totalTasks,
    createTask,
    getTasks,
    updateTask,
    updateTaskStatus,
    deleteTask,
    restoreTask,
    purgeDeletedTasks,

    // Task Comments
    taskCommentLoading,
    taskComments,
    createTaskComment,
    getTaskComments,
    updateTaskComment,
    deleteTaskComment,

    // Resources
    resourceLoading,
    resources,
    totalResources,
    createResource,
    getResources,
    updateResource,
    deleteResource,
    restoreResource,

    // Resource Booking
    resourceBookingLoading,
    resourceBookings,
    totalResourceBookings,
    createResourceBooking,
    getResourceBookings,
    updateResourceBooking,
    deleteResourceBooking,

    // Credentials
    credentialLoading,
    credentials,
    totalCredentials,
    createCredential,
    getCredentials,
    getCredentialById,
    updateCredential,
    deleteCredential,
    downloadCredentialEnvFile,
  };

  return <MyContext.Provider value={value}>{children}</MyContext.Provider>;
};
