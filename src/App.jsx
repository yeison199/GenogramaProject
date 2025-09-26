import React, { useState, useCallback, useMemo } from 'react';
import {
  ReactFlow,
  ReactFlowProvider,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  Handle,
  Position,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
} from '@xyflow/react';
import { toPng, toSvg } from 'html-to-image';
import '@xyflow/react/dist/style.css';
import {
  MantineProvider,
  AppShell,
  Drawer,
  Button,
  TextInput,
  Select,
  MultiSelect,
  Group,
  Stack,
  Title,
  Text,
  Card,
  ActionIcon,
  Divider,
  Badge,
  NumberInput,
  Textarea,
  Switch,
  Tabs,
  Box,
  Paper,
  Modal,
  Grid,
} from '@mantine/core';
import {
  IconSettings,
  IconUser,
  IconHeart,
  IconUsers,
  IconDownload,
  IconPlus,
  IconTrash,
  IconEdit,
  IconX,
  IconMenu2,
} from '@tabler/icons-react';
import { notifications } from '@mantine/notifications';
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';

// Componente personalizado para nodos de personas
const PersonNode = ({ data, selected }) => {
  const { person, onEdit, onDelete } = data;
  
  // Determinar si es mujer (círculo) o hombre (cuadrado)
  const isFemale = person.gender === 'femenino' || person.gender === 'female' || person.gender === 'F';
  const isMale = person.gender === 'masculino' || person.gender === 'male' || person.gender === 'M';
  
  const nodeStyle = {
    width: 100,
    height: 100,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: selected ? '#e3f2fd' : 'white',
    border: selected ? '4px solid #1976d2' : person.patient ? '4px solid #333' : '2px solid #333',
    borderRadius: isFemale ? '50%' : '8px', // Círculo para mujeres, cuadrado para hombres
    cursor: 'pointer',
    position: 'relative',
    boxShadow: selected ? '0 0 15px rgba(25, 118, 210, 0.5)' : '0 2px 8px rgba(0,0,0,0.1)',
    transition: 'all 0.2s ease',
  };
  
  return (
    <div style={nodeStyle}>
      <Stack gap="xs" align="center" style={{ padding: '8px' }}>
        <Text size="xs" fw={600} ta="center" style={{ 
          lineHeight: 1.2,
          maxWidth: '80px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap'
        }}>
          {person.name || 'Sin nombre'}
        </Text>
        
        {(person.birth || person.death) && (
          <Text size="xs" c="dimmed" ta="center">
            {person.birth}{person.death ? `–${person.death}` : ''}
          </Text>
        )}
        
        {person.death && (
          <div style={{ 
            position: 'absolute', 
            top: '10px', 
            left: '10px', 
            right: '10px', 
            bottom: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            pointerEvents: 'none'
          }}>
            <div style={{
              width: '60px',
              height: '2px',
              backgroundColor: '#dc2626',
              transform: 'rotate(45deg)',
              position: 'absolute'
            }} />
          </div>
        )}
      </Stack>
      
      {/* Botones de editar y eliminar - solo visibles cuando está seleccionado */}
      {selected && (
        <div style={{
          position: 'absolute',
          top: '-8px',
          right: '-8px',
          display: 'flex',
          gap: '2px'
        }}>
          <ActionIcon
            size="xs"
            variant="filled"
            color="blue"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(person);
            }}
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}
          >
            ✏️
          </ActionIcon>
          <ActionIcon
            size="xs"
            variant="filled"
            color="red"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(person.id);
            }}
            style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.2)' }}
          >
            🗑️
          </ActionIcon>
        </div>
      )}
      
      {/* Handles para conexiones */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: '#1976d2',
          border: 'none',
        }}
      />
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: '#1976d2',
          border: 'none',
        }}
      />
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: '#1976d2',
          border: 'none',
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: '#1976d2',
          border: 'none',
        }}
      />
    </div>
  );
};

const nodeTypes = {
  person: PersonNode,
};

// Componente interno que usa useReactFlow
function GenogramFlow() {
  const { getNodes, getViewport } = useReactFlow();

  // Datos de precarga por defecto
  // Datos del genograma basados en el archivo Genograma.txt
  const defaultNodes = [
    // Generación de abuelos
    {
      id: 'jose',
      type: 'person',
      position: { x: 600, y: 80 },
      data: {
        label: 'José',
        person: {
          id: 'jose',
          name: 'José',
          gender: 'M',
          birth: '1935',
          death: '2010',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'marta',
      type: 'person',
      position: { x: 720, y: 80 },
      data: {
        label: 'Marta',
        person: {
          id: 'marta',
          name: 'Marta',
          gender: 'F',
          birth: '1938',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    // Generación de padres
    {
      id: 'ricardo',
      type: 'person',
      position: { x: 520, y: 220 },
      data: {
        label: 'Ricardo',
        person: {
          id: 'ricardo',
          name: 'Ricardo',
          gender: 'M',
          birth: '1962',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'ana',
      type: 'person',
      position: { x: 640, y: 220 },
      data: {
        label: 'Ana',
        person: {
          id: 'ana',
          name: 'Ana',
          gender: 'F',
          birth: '1965',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'luis',
      type: 'person',
      position: { x: 760, y: 220 },
      data: {
        label: 'Luis',
        person: {
          id: 'luis',
          name: 'Luis',
          gender: 'M',
          birth: '1968',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'laura',
      type: 'person',
      position: { x: 420, y: 220 },
      data: {
        label: 'Laura',
        person: {
          id: 'laura',
          name: 'Laura',
          gender: 'F',
          birth: '1964',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'patricia',
      type: 'person',
      position: { x: 860, y: 220 },
      data: {
        label: 'Patricia',
        person: {
          id: 'patricia',
          name: 'Patricia',
          gender: 'F',
          birth: '1970',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    // Generación de hijos
    {
      id: 'martin',
      type: 'person',
      position: { x: 440, y: 380 },
      data: {
        label: 'Martín',
        person: {
          id: 'martin',
          name: 'Martín',
          gender: 'M',
          birth: '1986',
          death: '',
          patient: true // Paciente identificado
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'clara',
      type: 'person',
      position: { x: 520, y: 380 },
      data: {
        label: 'Clara',
        person: {
          id: 'clara',
          name: 'Clara',
          gender: 'F',
          birth: '1989',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'pablo',
      type: 'person',
      position: { x: 720, y: 380 },
      data: {
        label: 'Pablo',
        person: {
          id: 'pablo',
          name: 'Pablo',
          gender: 'M',
          birth: '1997',
          death: '2010',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'carolina',
      type: 'person',
      position: { x: 800, y: 380 },
      data: {
        label: 'Carolina',
        person: {
          id: 'carolina',
          name: 'Carolina',
          gender: 'F',
          birth: '1997',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    {
      id: 'sofia',
      type: 'person',
      position: { x: 360, y: 380 },
      data: {
        label: 'Sofía',
        person: {
          id: 'sofia',
          name: 'Sofía',
          gender: 'F',
          birth: '1987',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    },
    // Generación de nietos
    {
      id: 'emma',
      type: 'person',
      position: { x: 380, y: 540 },
      data: {
        label: 'Emma',
        person: {
          id: 'emma',
          name: 'Emma',
          gender: 'F',
          birth: '2018',
          death: '',
          patient: false
        },
        onEdit: (person) => editPerson(person),
        onDelete: (id) => deletePerson(id)
      }
    }
  ];

  const defaultEdges = [
    // Relaciones de pareja - Generación de abuelos
    {
      id: 'marriage-jose-marta',
      source: 'jose',
      target: 'marta',
      type: 'smoothstep',
      style: { stroke: '#000000', strokeWidth: 2 },
      label: 'M/1960',
      data: {
        type: 'marriage',
        sourcePersonName: 'José',
        targetPersonName: 'Marta',
        startDate: '1960',
        status: 'active',
        characteristics: ['close'],
        intensity: 8,
        notes: 'Matrimonio de 50 años'
      }
    },
    // Relaciones de pareja - Generación de padres
    {
      id: 'marriage-ricardo-ana',
      source: 'ricardo',
      target: 'ana',
      type: 'smoothstep',
      style: { stroke: '#000000', strokeWidth: 2 },
      label: 'M/1985',
      data: {
        type: 'marriage',
        sourcePersonName: 'Ricardo',
        targetPersonName: 'Ana',
        startDate: '1985',
        status: 'active',
        characteristics: ['close'],
        intensity: 7,
        notes: 'Matrimonio estable'
      }
    },
    {
      id: 'marriage-luis-patricia',
      source: 'luis',
      target: 'patricia',
      type: 'smoothstep',
      style: { stroke: '#000000', strokeWidth: 2 },
      label: 'M/1995',
      data: {
        type: 'marriage',
        sourcePersonName: 'Luis',
        targetPersonName: 'Patricia',
        startDate: '1995',
        status: 'active',
        characteristics: ['distant'],
        intensity: 6,
        notes: 'Matrimonio con distancia emocional'
      }
    },
    // Relaciones padre-hijo - De José y Marta a sus hijos
    {
      id: 'parent-jose-ricardo',
      source: 'jose',
      target: 'ricardo',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'José',
        targetPersonName: 'Ricardo',
        startDate: '1962',
        status: 'active',
        characteristics: ['close'],
        intensity: 8,
        notes: 'Relación padre-hijo muy cercana'
      }
    },
    {
      id: 'parent-marta-ricardo',
      source: 'marta',
      target: 'ricardo',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Marta',
        targetPersonName: 'Ricardo',
        startDate: '1962',
        status: 'active',
        characteristics: ['close'],
        intensity: 8,
        notes: 'Relación madre-hijo muy cercana'
      }
    },
    {
      id: 'parent-jose-luis',
      source: 'jose',
      target: 'luis',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'José',
        targetPersonName: 'Luis',
        startDate: '1968',
        status: 'active',
        intensity: 7,
        notes: 'Relación padre-hijo'
      }
    },
    {
      id: 'parent-marta-luis',
      source: 'marta',
      target: 'luis',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Marta',
        targetPersonName: 'Luis',
        startDate: '1968',
        status: 'active',
        intensity: 7,
        notes: 'Relación madre-hijo'
      }
    },
    // Relaciones padre-hijo - De Ricardo y Ana a sus hijos
    {
      id: 'parent-ricardo-martin',
      source: 'ricardo',
      target: 'martin',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Ricardo',
        targetPersonName: 'Martín',
        startDate: '1986',
        status: 'active',
        intensity: 9,
        notes: 'Relación muy cercana padre-hijo'
      }
    },
    {
      id: 'parent-ana-martin',
      source: 'ana',
      target: 'martin',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Ana',
        targetPersonName: 'Martín',
        startDate: '1986',
        status: 'active',
        intensity: 9,
        notes: 'Relación muy cercana madre-hijo'
      }
    },
    {
      id: 'parent-ricardo-clara',
      source: 'ricardo',
      target: 'clara',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Ricardo',
        targetPersonName: 'Clara',
        startDate: '1989',
        status: 'active',
        intensity: 8,
        notes: 'Relación padre-hija'
      }
    },
    {
      id: 'parent-ana-clara',
      source: 'ana',
      target: 'clara',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Ana',
        targetPersonName: 'Clara',
        startDate: '1989',
        status: 'active',
        intensity: 8,
        notes: 'Relación madre-hija'
      }
    },
    // Relaciones padre-hijo - De Luis y Patricia a sus hijos
    {
      id: 'parent-luis-pablo',
      source: 'luis',
      target: 'pablo',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Luis',
        targetPersonName: 'Pablo',
        startDate: '1997',
        status: 'active',
        intensity: 6,
        notes: 'Relación padre-hijo (fallecido)'
      }
    },
    {
      id: 'parent-patricia-pablo',
      source: 'patricia',
      target: 'pablo',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Patricia',
        targetPersonName: 'Pablo',
        startDate: '1997',
        status: 'active',
        intensity: 6,
        notes: 'Relación madre-hijo (fallecido)'
      }
    },
    {
      id: 'parent-luis-carolina',
      source: 'luis',
      target: 'carolina',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Luis',
        targetPersonName: 'Carolina',
        startDate: '1997',
        status: 'active',
        intensity: 7,
        notes: 'Relación padre-hija'
      }
    },
    {
      id: 'parent-patricia-carolina',
      source: 'patricia',
      target: 'carolina',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Patricia',
        targetPersonName: 'Carolina',
        startDate: '1997',
        status: 'active',
        intensity: 7,
        notes: 'Relación madre-hija'
      }
    },
    // Relación de Martín y Sofía (padres de Emma)
    {
      id: 'marriage-martin-sofia',
      source: 'martin',
      target: 'sofia',
      type: 'smoothstep',
      style: { stroke: '#000000', strokeWidth: 2 },
      label: '',
      data: {
        type: 'marriage',
        sourcePersonName: 'Martín',
        targetPersonName: 'Sofía',
        startDate: '2015',
        status: 'active',
        intensity: 8,
        notes: 'Matrimonio joven'
      }
    },
    // Relaciones padre-hijo - De Martín y Sofía a Emma
    {
      id: 'parent-martin-emma',
      source: 'martin',
      target: 'emma',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Martín',
        targetPersonName: 'Emma',
        startDate: '2018',
        status: 'active',
        intensity: 10,
        notes: 'Relación muy cercana padre-hija'
      }
    },
    {
      id: 'parent-sofia-emma',
      source: 'sofia',
      target: 'emma',
      type: 'smoothstep',
      style: { stroke: '#2ecc71', strokeWidth: 2 },
      label: '',
      data: {
        type: 'parent-child',
        sourcePersonName: 'Sofía',
        targetPersonName: 'Emma',
        startDate: '2018',
        status: 'active',
        intensity: 10,
        notes: 'Relación muy cercana madre-hija'
      }
    }
  ];
  // Estados principales
  const [nodes, setNodes, onNodesChange] = useNodesState(defaultNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(defaultEdges);
  const [drawerOpened, setDrawerOpened] = useState(true);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [editingPerson, setEditingPerson] = useState(null);
  const [editPersonModal, setEditPersonModal] = useState(false);
  const [activeTab, setActiveTab] = useState('people');

  // Estados para el modal de conexión
  const [connectionModal, setConnectionModal] = useState({
    opened: false,
    sourceNode: null,
    targetNode: null,
    connection: null
  });

  // Estado para el modal de edición de relaciones
  const [editRelationshipModal, setEditRelationshipModal] = useState({
    opened: false,
    edge: null
  });
  
  // Estados para formularios
  const [newPerson, setNewPerson] = useState({
    name: '',
    gender: 'male',
    birthYear: '',
    deathYear: '',
    isDead: false,
    patient: false,
  });

  // Estados para formularios de relaciones con propiedades adicionales
  const [relationshipForm, setRelationshipForm] = useState({
    person1: '',
    person2: '',
    type: '',
    startDate: '',
    endDate: '',
    status: 'active', // active, inactive, ended
    characteristics: [], // ['close', 'distant', 'conflict'] - características emocionales separadas del tipo
    notes: '',
    intensity: 5 // 1-10 scale for emotional relationships
  });

  // Estado para el formulario de edición de relaciones
  const [editRelationshipForm, setEditRelationshipForm] = useState({
    type: '',
    startDate: '',
    endDate: '',
    status: 'active',
    characteristics: [], // ['close', 'distant', 'conflict'] - características emocionales separadas del tipo
    notes: '',
    intensity: 5
  });

  // Generar ID único
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Agregar nueva persona
  const addPerson = useCallback(() => {
    if (!newPerson.name.trim()) {
      notifications.show({
        title: 'Error',
        message: 'El nombre es requerido',
        color: 'red',
      });
      return;
    }

    const id = generateId();
    const newNode = {
      id,
      type: 'person',
      position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
      data: {
        person: { 
          ...newPerson, 
          id,
          birth: newPerson.birthYear,
          death: newPerson.isDead ? newPerson.deathYear : null
        },
        onEdit: editPerson,
        onDelete: deletePerson,
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setNewPerson({
      name: '',
      gender: 'male',
      birthYear: '',
      deathYear: '',
      isDead: false,
      patient: false,
    });

    notifications.show({
      title: 'Éxito',
      message: 'Persona agregada correctamente',
      color: 'green',
    });
  }, [newPerson, setNodes]);

  // Eliminar persona
  const deletePerson = useCallback((personId) => {
    setNodes((nds) => nds.filter((node) => node.id !== personId));
    setEdges((eds) => eds.filter((edge) => edge.source !== personId && edge.target !== personId));
    
    notifications.show({
      title: 'Eliminado',
      message: 'Persona eliminada correctamente',
      color: 'orange',
    });
  }, [setNodes, setEdges]);

  // Función para editar persona
  const editPerson = useCallback((person) => {
    setEditingPerson({ ...person });
    setEditPersonModal(true);
  }, []);

  // Actualizar persona
  const updatePerson = useCallback(() => {
    if (!editingPerson?.name?.trim()) {
      notifications.show({
        title: 'Error',
        message: 'El nombre es requerido',
        color: 'red',
      });
      return;
    }

    setNodes((nds) =>
      nds.map((node) =>
        node.id === editingPerson.id
          ? {
              ...node,
              data: {
                ...node.data,
                person: editingPerson,
                onEdit: editPerson,
                onDelete: deletePerson,
              },
            }
          : node
      )
    );

    setEditingPerson(null);
    setEditPersonModal(false);
    notifications.show({
      title: 'Actualizado',
      message: 'Persona actualizada correctamente',
      color: 'blue',
    });
  }, [editingPerson, setNodes, editPerson, deletePerson]);

  // Función para agregar relación desde el formulario
  const addRelationship = useCallback(() => {
    if (!relationshipForm.person1 || !relationshipForm.person2 || !relationshipForm.type) {
      notifications.show({
        title: 'Error',
        message: 'Por favor completa todos los campos requeridos',
        color: 'red'
      });
      return;
    }

    if (relationshipForm.person1 === relationshipForm.person2) {
      notifications.show({
        title: 'Error',
        message: 'No puedes crear una relación de una persona consigo misma',
        color: 'red'
      });
      return;
    }

    const newEdge = {
      id: `edge-${Date.now()}`,
      source: relationshipForm.person1,
      target: relationshipForm.person2,
      type: 'smoothstep',
      style: getRelationshipStyle(relationshipForm.type, relationshipForm.characteristics || []),
      label: getRelationshipLabel(relationshipForm.type),
      data: {
        type: relationshipForm.type,
        sourcePersonName: nodes.find(n => n.id === relationshipForm.person1)?.data?.person?.name || 'Desconocido',
        targetPersonName: nodes.find(n => n.id === relationshipForm.person2)?.data?.person?.name || 'Desconocido',
        startDate: relationshipForm.startDate,
        endDate: relationshipForm.endDate,
        status: relationshipForm.status,
        characteristics: relationshipForm.characteristics || [],
        intensity: relationshipForm.intensity,
        notes: relationshipForm.notes
      }
    };

    setEdges((eds) => addEdge(newEdge, eds));
    
    // Limpiar formulario
    setRelationshipForm({
      person1: '',
      person2: '',
      type: '',
      startDate: '',
      endDate: '',
      status: 'active',
      characteristics: [],
      notes: '',
      intensity: 5
    });

    notifications.show({
      title: 'Relación creada',
      message: `Se ha creado una relación de tipo "${relationshipTypes.find(r => r.value === relationshipForm.type)?.label}"`,
      color: 'green'
    });
  }, [relationshipForm, setEdges, nodes]);

  // Función para manejar conexiones drag-and-drop
  const onConnect = useCallback((params) => {
    const sourceNode = nodes.find(node => node.id === params.source);
    const targetNode = nodes.find(node => node.id === params.target);
    
    // Abrir modal para seleccionar tipo de relación
    setConnectionModal({
      opened: true,
      sourceNode,
      targetNode,
      connection: params
    });
  }, [nodes]);

  // Función para manejar clic en aristas/relaciones
  const onEdgeClick = useCallback((event, edge) => {
    event.stopPropagation();
    
    // Cargar datos existentes de la relación en el formulario
    setEditRelationshipForm({
      type: edge.data?.type || '',
      startDate: edge.data?.startDate || '',
      endDate: edge.data?.endDate || '',
      status: edge.data?.status || 'active',
      characteristics: edge.data?.characteristics || [],
      notes: edge.data?.notes || '',
      intensity: edge.data?.intensity || 5
    });
    
    // Abrir modal para editar la relación
    setEditRelationshipModal({
      opened: true,
      edge: edge
    });
  }, []);

  // Definir tipos de relaciones
  const relationshipTypes = [
    // Relaciones de pareja
    { value: 'matrimonio', label: 'Matrimonio', category: 'pareja' },
    { value: 'separacion', label: 'Separación', category: 'pareja' },
    { value: 'divorcio', label: 'Divorcio', category: 'pareja' },
    { value: 'convivencia', label: 'Convivencia', category: 'pareja' },
    { value: 'union-libre', label: 'Unión Libre', category: 'pareja' },
    
    // Relaciones familiares
    { value: 'padre-hijo', label: 'Padre/Hijo', category: 'familiar' },
    { value: 'hermanos', label: 'Hermanos', category: 'familiar' },
    { value: 'abuelo-nieto', label: 'Abuelo/Nieto', category: 'familiar' },
    { value: 'tio-sobrino', label: 'Tío/Sobrino', category: 'familiar' },
    { value: 'primo', label: 'Primos', category: 'familiar' },
    
    // Relaciones sociales (sin duplicar las emocionales que ahora son características)
    { value: 'amistad', label: 'Amistad', category: 'social' },
    { value: 'cuidador', label: 'Cuidador', category: 'social' }
  ];

  // Función para crear relación desde el modal de conexión con propiedades adicionales
  const createConnectionRelationship = (relationshipType, additionalData = {}) => {
    const { connection, sourceNode, targetNode } = connectionModal;
    
    // Crear la arista visual
    const newEdge = {
      id: `edge-${Date.now()}`,
      source: connection.source,
      target: connection.target,
      type: 'smoothstep',
      style: getRelationshipStyle(relationshipType, []),
      label: getRelationshipLabel(relationshipType),
      data: {
        type: relationshipType,
        sourcePersonName: sourceNode?.data?.person?.name || 'Desconocido',
        targetPersonName: targetNode?.data?.person?.name || 'Desconocido',
        startDate: new Date().toISOString().split('T')[0], // Fecha actual por defecto
        status: 'active',
        intensity: relationshipType === 'cercania' ? 8 : relationshipType === 'distancia' ? 3 : relationshipType === 'conflicto' ? 2 : 5,
        notes: '',
        ...additionalData
      }
    };
    
    setEdges((eds) => addEdge(newEdge, eds));
    
    // Cerrar modal
    setConnectionModal({
      opened: false,
      sourceNode: null,
      targetNode: null,
      connection: null
    });
    
    notifications.show({
      title: 'Relación creada',
      message: `Se ha creado una relación de tipo "${relationshipTypes.find(r => r.value === relationshipType)?.label}" entre ${sourceNode?.data?.person?.name} y ${targetNode?.data?.person?.name}`,
      color: 'green'
    });
  };

  // Función para actualizar una relación existente
  const updateRelationship = useCallback(() => {
    if (!editRelationshipForm.type) {
      notifications.show({
        title: 'Error',
        message: 'Debe seleccionar un tipo de relación',
        color: 'red'
      });
      return;
    }

    const updatedEdge = {
      ...editRelationshipModal.edge,
      style: getRelationshipStyle(editRelationshipForm.type, editRelationshipForm.characteristics || []),
      label: getRelationshipLabel(editRelationshipForm.type),
      data: {
        ...editRelationshipModal.edge.data,
        type: editRelationshipForm.type,
        characteristics: editRelationshipForm.characteristics || [],
        startDate: editRelationshipForm.startDate,
        endDate: editRelationshipForm.endDate,
        status: editRelationshipForm.status,
        notes: editRelationshipForm.notes,
        intensity: editRelationshipForm.intensity
      }
    };

    // Actualizar la arista en el estado
    setEdges(edges => edges.map(edge => 
      edge.id === editRelationshipModal.edge.id ? updatedEdge : edge
    ));

    // Cerrar modal y limpiar formulario
    setEditRelationshipModal({ opened: false, edge: null });
    setEditRelationshipForm({
      type: '',
      startDate: '',
      endDate: '',
      status: 'active',
      notes: '',
      intensity: 5
    });

    notifications.show({
      title: 'Relación actualizada',
      message: `La relación ha sido actualizada a "${relationshipTypes.find(r => r.value === editRelationshipForm.type)?.label}"`,
      color: 'green'
    });
  }, [editRelationshipForm, editRelationshipModal.edge, setEdges, relationshipTypes]);

  // Función para obtener el estilo de la relación según el tipo y características
  const getRelationshipStyle = (type, characteristics = []) => {
    // Estilos base según el tipo de relación (parentesco)
    const baseStyles = {
      // Relaciones de pareja (según estándares de genograma)
      marriage: { stroke: '#111', strokeWidth: 2 }, // Matrimonio: línea sólida
      separation: { stroke: '#111', strokeWidth: 2, strokeDasharray: '8,6' }, // Separación: línea punteada
      divorce: { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,4' }, // Divorcio: línea cortada
      cohab: { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,8' }, // Convivencia: línea punteada larga
      union: { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,8' }, // Unión libre: línea punteada larga
      
      // Relaciones familiares
      'parent-child': { stroke: '#111', strokeWidth: 2 }, // Línea sólida negra
      siblings: { stroke: '#111', strokeWidth: 2 },
      'grandparent-grandchild': { stroke: '#111', strokeWidth: 2 },
      
      // Compatibilidad con nombres anteriores
      'padre-hijo': { stroke: '#111', strokeWidth: 2 },
      hermanos: { stroke: '#111', strokeWidth: 2 },
      'abuelo-nieto': { stroke: '#111', strokeWidth: 2 },
      matrimonio: { stroke: '#111', strokeWidth: 2 },
      separacion: { stroke: '#111', strokeWidth: 2, strokeDasharray: '8,6' },
      divorcio: { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,4' },
      convivencia: { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,8' },
      'union-libre': { stroke: '#111', strokeWidth: 2, strokeDasharray: '2,8' }
    };
    
    let style = baseStyles[type] || { stroke: '#111', strokeWidth: 2 };
    
    // Aplicar modificaciones según las características emocionales
    if (characteristics.includes('close')) {
      style = { ...style, stroke: '#16a34a' }; // Verde para cercanía
    } else if (characteristics.includes('distant')) {
      style = { ...style, stroke: '#2563eb', strokeDasharray: '6,6' }; // Azul punteado para distancia
    } else if (characteristics.includes('conflict')) {
      style = { ...style, stroke: '#dc2626', strokeWidth: 3 }; // Rojo grueso para conflicto
    }
    
    return style;
  };

  // Función para obtener la etiqueta de la relación (sin emojis para mejor exportación)
  const getRelationshipLabel = (type) => {
    const labels = {
      marriage: 'M',
      separation: 'S', 
      divorce: 'D',
      cohab: 'C',
      union: 'U',
      matrimonio: 'M',
      separacion: 'S',
      divorcio: 'D',
      convivencia: 'C',
      'union-libre': 'U',
      'parent-child': '',
      siblings: '',
      'grandparent-grandchild': '',
      'padre-hijo': '',
      hermanos: '',
      'abuelo-nieto': ''
    };
    
    return labels[type] || '';
  };
  const personOptions = useMemo(() => 
    nodes.map((node) => ({
      value: node.id,
      label: node.data.person.name || 'Sin nombre',
    })), [nodes]
  );

  // Descargar como imagen
  const downloadImage = useCallback((format = 'png') => {
    const nodesBounds = getNodesBounds(getNodes());
    const imageWidth = nodesBounds.width + 200;
    const imageHeight = nodesBounds.height + 200;

    const transform = getViewportForBounds(
      nodesBounds,
      imageWidth,
      imageHeight,
      0.5,
      2,
    );

    const viewport = document.querySelector('.react-flow__viewport');
    
    if (!viewport) {
      notifications.show({
        title: 'Error',
        message: 'No se pudo encontrar el viewport del genograma',
        color: 'red',
      });
      return;
    }

    const downloadOptions = {
      backgroundColor: '#ffffff',
      width: imageWidth,
      height: imageHeight,
      style: {
        width: imageWidth,
        height: imageHeight,
        transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.zoom})`,
      },
      filter: (node) => {
        // Excluir controles y minimapa de la descarga
        if (
          node?.classList?.contains('react-flow__minimap') ||
          node?.classList?.contains('react-flow__controls') ||
          node?.classList?.contains('react-flow__panel')
        ) {
          return false;
        }
        return true;
      },
    };

    const downloadFile = (dataUrl, filename) => {
      const a = document.createElement('a');
      a.setAttribute('download', filename);
      a.setAttribute('href', dataUrl);
      a.click();
    };

    if (format === 'svg') {
      toSvg(viewport, downloadOptions)
        .then((dataUrl) => {
          downloadFile(dataUrl, 'genograma.svg');
          notifications.show({
            title: 'Descarga completada',
            message: 'El genograma se ha descargado como SVG',
            color: 'green',
          });
        })
        .catch((error) => {
          console.error('Error al descargar SVG:', error);
          notifications.show({
            title: 'Error',
            message: 'No se pudo descargar el genograma como SVG',
            color: 'red',
          });
        });
    } else if (format === 'png') {
      toPng(viewport, downloadOptions)
        .then((dataUrl) => {
          downloadFile(dataUrl, 'genograma.png');
          notifications.show({
            title: 'Descarga completada',
            message: 'El genograma se ha descargado como PNG',
            color: 'green',
          });
        })
        .catch((error) => {
          console.error('Error al descargar PNG:', error);
          notifications.show({
            title: 'Error',
            message: 'No se pudo descargar el genograma como PNG',
            color: 'red',
          });
        });
    }
  }, [getNodes]);

  // Descargar como JSON
  const downloadJSON = useCallback(() => {
    const flowData = {
      nodes: nodes.map(node => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data
      })),
      edges: edges.map(edge => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
        type: edge.type,
        data: edge.data,
        label: edge.label,
        style: edge.style
      })),
      viewport: getViewport(),
      metadata: {
        exportDate: new Date().toISOString(),
        version: '1.0',
        description: 'Genograma exportado desde la aplicación'
      }
    };

    const dataStr = JSON.stringify(flowData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const a = document.createElement('a');
    a.setAttribute('download', 'genograma.json');
    a.setAttribute('href', url);
    a.click();
    
    URL.revokeObjectURL(url);
    
    notifications.show({
      title: 'Descarga completada',
      message: 'Los datos del genograma se han descargado como JSON',
      color: 'green',
    });
  }, [nodes, edges, getViewport]);

  return (
    <AppShell
      navbar={{ width: 0, breakpoint: 'sm' }}
      padding="0"
      style={{ height: '100vh' }}
    >
      <Box style={{ height: '100vh', position: 'relative' }}>
        {/* Botón para abrir panel */}
        <ActionIcon
          size="lg"
          variant="filled"
          color="blue"
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            zIndex: 1000,
          }}
          onClick={() => setDrawerOpened(true)}
        >
          <IconMenu2 size={20} />
        </ActionIcon>

        {/* Canvas principal con React Flow */}
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onEdgeClick={onEdgeClick}
          nodeTypes={nodeTypes}
          fitView
          style={{ width: '100%', height: '100%' }}
        >
          <Controls />
          <MiniMap />
          <Background variant="dots" gap={12} size={1} />
          
          <Panel position="top-left">
            <Paper p="md" shadow="md" radius="md">
              <Title order={4} mb="xs">Genograma Familiar</Title>
              <Text size="sm" c="dimmed">
                Arrastra para mover • Conecta nodos para crear relaciones
              </Text>
            </Paper>
          </Panel>
        </ReactFlow>

        {/* Panel flotante de configuración */}
        <Drawer
          opened={drawerOpened}
          onClose={() => setDrawerOpened(false)}
          title={
            <Group>
              <IconSettings size={20} />
              <Text fw={500}>Panel de Control</Text>
            </Group>
          }
          position="right"
          size="400px"
          overlayProps={{ backgroundOpacity: 0.5, blur: 4 }}
        >
          <Tabs value={activeTab} onChange={setActiveTab}>
            <Tabs.List>
              <Tabs.Tab value="people" leftSection={<IconUser size={16} />}>
                Personas
              </Tabs.Tab>
              <Tabs.Tab value="relationships" leftSection={<IconHeart size={16} />}>
                Relaciones
              </Tabs.Tab>
              <Tabs.Tab value="actions" leftSection={<IconUsers size={16} />}>
                Acciones
              </Tabs.Tab>
            </Tabs.List>

            {/* Tab de Personas */}
            <Tabs.Panel value="people" pt="md">
              <Stack gap="md">
                <Title order={5}>Agregar Persona</Title>
                
                <TextInput
                  label="Nombre completo"
                  placeholder="Ingresa el nombre"
                  value={newPerson.name}
                  onChange={(e) => setNewPerson({ ...newPerson, name: e.target.value })}
                />

                <Select
                  label="Género"
                  data={[
                    { value: 'male', label: 'Masculino' },
                    { value: 'female', label: 'Femenino' },
                    { value: 'other', label: 'Otro' },
                  ]}
                  value={newPerson.gender}
                  onChange={(value) => setNewPerson({ ...newPerson, gender: value })}
                />

                <Group grow>
                  <NumberInput
                    label="Año de nacimiento"
                    placeholder="1990"
                    value={newPerson.birthYear}
                    onChange={(value) => setNewPerson({ ...newPerson, birthYear: value })}
                  />
                  
                  <NumberInput
                    label="Año de muerte"
                    placeholder="Opcional"
                    value={newPerson.deathYear}
                    onChange={(value) => setNewPerson({ ...newPerson, deathYear: value })}
                    disabled={!newPerson.isDead}
                  />
                </Group>

                <Switch
                  label="Persona fallecida"
                  checked={newPerson.isDead}
                  onChange={(e) => setNewPerson({ ...newPerson, isDead: e.currentTarget.checked })}
                />

                <Switch
                  label="Paciente identificado (doble borde)"
                  checked={newPerson.patient}
                  onChange={(e) => setNewPerson({ ...newPerson, patient: e.currentTarget.checked })}
                />

                <Button
                  leftSection={<IconPlus size={16} />}
                  onClick={addPerson}
                  fullWidth
                >
                  Agregar Persona
                </Button>

                {/* Editor de persona seleccionada */}
                {editingPerson && (
                  <>
                    <Divider my="md" />
                    <Title order={5}>Editar Persona</Title>
                    
                    <TextInput
                      label="Nombre completo"
                      value={editingPerson.name}
                      onChange={(e) => setEditingPerson({ ...editingPerson, name: e.target.value })}
                    />

                    <Select
                      label="Género"
                      data={[
                        { value: 'male', label: 'Masculino' },
                        { value: 'female', label: 'Femenino' },
                        { value: 'other', label: 'Otro' },
                      ]}
                      value={editingPerson.gender}
                      onChange={(value) => setEditingPerson({ ...editingPerson, gender: value })}
                    />

                    <Group grow>
                      <NumberInput
                        label="Año de nacimiento"
                        value={editingPerson.birthYear}
                        onChange={(value) => setEditingPerson({ ...editingPerson, birthYear: value })}
                      />
                      
                      <NumberInput
                        label="Año de muerte"
                        value={editingPerson.deathYear}
                        onChange={(value) => setEditingPerson({ ...editingPerson, deathYear: value })}
                        disabled={!editingPerson.isDead}
                      />
                    </Group>

                    <Switch
                      label="Persona fallecida"
                      checked={editingPerson.isDead}
                      onChange={(e) => setEditingPerson({ ...editingPerson, isDead: e.currentTarget.checked })}
                    />

                    <Group>
                      <Button onClick={updatePerson} flex={1}>
                        Guardar Cambios
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setEditingPerson(null)}
                        flex={1}
                      >
                        Cancelar
                      </Button>
                    </Group>
                  </>
                )}
              </Stack>
            </Tabs.Panel>

            {/* Tab de Relaciones */}
            <Tabs.Panel value="relationships" pt="md">
              <Stack gap="md">
                <Title order={5}>Crear Relación</Title>
                
                <Select
                  label="Primera persona"
                  placeholder="Selecciona una persona"
                  data={personOptions}
                  value={relationshipForm.person1}
                  onChange={(value) => setRelationshipForm({ ...relationshipForm, person1: value })}
                />

                <Select
                  label="Segunda persona"
                  placeholder="Selecciona una persona"
                  data={personOptions}
                  value={relationshipForm.person2}
                  onChange={(value) => setRelationshipForm({ ...relationshipForm, person2: value })}
                />

                <Select
                  label="Tipo de relación"
                  data={relationshipTypes.map(type => ({ value: type.value, label: type.label }))}
                  value={relationshipForm.type}
                  onChange={(value) => setRelationshipForm({ ...relationshipForm, type: value })}
                />

                {/* Campos adicionales para propiedades de la relación */}
                <Group grow>
                  <TextInput
                    label="Fecha de inicio"
                    type="date"
                    value={relationshipForm.startDate}
                    onChange={(event) => setRelationshipForm({ ...relationshipForm, startDate: event.currentTarget.value })}
                  />
                  <TextInput
                    label="Fecha de fin (opcional)"
                    type="date"
                    value={relationshipForm.endDate}
                    onChange={(event) => setRelationshipForm({ ...relationshipForm, endDate: event.currentTarget.value })}
                  />
                </Group>

                <Select
                  label="Estado de la relación"
                  data={[
                    { value: 'active', label: 'Activa' },
                    { value: 'inactive', label: 'Inactiva' },
                    { value: 'ended', label: 'Terminada' }
                  ]}
                  value={relationshipForm.status}
                  onChange={(value) => setRelationshipForm({ ...relationshipForm, status: value })}
                />

                {/* Campo de características emocionales */}
                <MultiSelect
                  label="Características emocionales (opcional)"
                  description="Selecciona las características que describen esta relación"
                  placeholder="Selecciona características..."
                  data={[
                    { value: 'close', label: 'Cercanía' },
                    { value: 'distant', label: 'Distancia' },
                    { value: 'conflict', label: 'Conflicto' }
                  ]}
                  value={relationshipForm.characteristics}
                  onChange={(value) => setRelationshipForm({ ...relationshipForm, characteristics: value })}
                />

                {/* Campo de intensidad solo para relaciones emocionales */}
                {relationshipForm.characteristics.length > 0 && (
                  <NumberInput
                    label="Intensidad de la relación"
                    description="Escala del 1 al 10 (1 = muy baja, 10 = muy alta)"
                    min={1}
                    max={10}
                    value={relationshipForm.intensity}
                    onChange={(value) => setRelationshipForm({ ...relationshipForm, intensity: value || 5 })}
                  />
                )}

                <TextInput
                  label="Notas adicionales (opcional)"
                  placeholder="Información adicional sobre la relación..."
                  value={relationshipForm.notes}
                  onChange={(event) => setRelationshipForm({ ...relationshipForm, notes: event.currentTarget.value })}
                />

                <Button
                  leftSection={<IconHeart size={16} />}
                  onClick={addRelationship}
                  fullWidth
                >
                  Crear Relación
                </Button>

                <Text size="sm" c="dimmed">
                  También puedes conectar personas arrastrando desde los puntos de conexión de cada nodo.
                </Text>
              </Stack>
            </Tabs.Panel>

            {/* Tab de Acciones */}
            <Tabs.Panel value="actions" pt="md">
              <Stack gap="md">
                <Title order={5}>Acciones del Genograma</Title>
                
                <Group grow>
                  <Button
                    leftSection={<IconDownload size={16} />}
                    variant="outline"
                    onClick={() => downloadImage('png')}
                    size="sm"
                  >
                    PNG
                  </Button>
                  <Button
                    leftSection={<IconDownload size={16} />}
                    variant="outline"
                    onClick={() => downloadImage('svg')}
                    size="sm"
                  >
                    SVG
                  </Button>
                </Group>

                <Button
                  leftSection={<IconDownload size={16} />}
                  variant="filled"
                  onClick={downloadJSON}
                  fullWidth
                >
                  Descargar Datos (JSON)
                </Button>

                <Divider />

                <Title order={6}>Estadísticas</Title>
                <Group>
                  <Badge variant="light" color="blue">
                    {nodes.length} Personas
                  </Badge>
                  <Badge variant="light" color="pink">
                    {edges.length} Relaciones
                  </Badge>
                </Group>

                <Divider />

                <Title order={6}>Ayuda Rápida</Title>
                <Text size="sm" c="dimmed">
                  • Arrastra los nodos para reorganizar el genograma
                  <br />
                  • Usa los controles en la esquina inferior izquierda
                  <br />
                  • El minimapa te ayuda a navegar en genogramas grandes
                  <br />
                  • Conecta nodos arrastrando desde sus bordes
                </Text>
              </Stack>
            </Tabs.Panel>
          </Tabs>
        </Drawer>

        {/* Modal para seleccionar tipo de relación al conectar nodos */}
        <Modal
          opened={connectionModal.opened}
          onClose={() => setConnectionModal({ opened: false, sourceNode: null, targetNode: null, connection: null })}
          title="Crear Relación"
          size="lg"
        >
          <Stack spacing="md">
            <Text>
              Conectando: <strong>{connectionModal.sourceNode?.data?.label}</strong> con <strong>{connectionModal.targetNode?.data?.label}</strong>
            </Text>
            
            <Divider />
            
            <Text size="sm" c="dimmed">Selecciona el tipo de relación:</Text>
            
            {/* Relaciones de Pareja */}
            <div>
              <Text size="sm" fw={500} mb="xs">Relaciones de Pareja</Text>
              <Grid>
                {relationshipTypes.filter(r => r.category === 'pareja').map((type) => (
                  <Grid.Col span={6} key={type.value}>
                    <Button
                      variant="light"
                      fullWidth
                      leftSection={getRelationshipLabel(type.value)}
                      onClick={() => createConnectionRelationship(type.value)}
                    >
                      {type.label}
                    </Button>
                  </Grid.Col>
                ))}
              </Grid>
            </div>
            
            {/* Relaciones Familiares */}
            <div>
              <Text size="sm" fw={500} mb="xs">Relaciones Familiares</Text>
              <Grid>
                {relationshipTypes.filter(r => r.category === 'familiar').map((type) => (
                  <Grid.Col span={6} key={type.value}>
                    <Button
                      variant="light"
                      fullWidth
                      leftSection={getRelationshipLabel(type.value)}
                      onClick={() => createConnectionRelationship(type.value)}
                    >
                      {type.label}
                    </Button>
                  </Grid.Col>
                ))}
              </Grid>
            </div>
            
            {/* Relaciones Sociales */}
            <div>
              <Text size="sm" fw={500} mb="xs">Relaciones Sociales</Text>
              <Grid>
                {relationshipTypes.filter(r => r.category === 'social').map((type) => (
                  <Grid.Col span={6} key={type.value}>
                    <Button
                      variant="light"
                      fullWidth
                      leftSection={getRelationshipLabel(type.value)}
                      onClick={() => createConnectionRelationship(type.value)}
                    >
                      {type.label}
                    </Button>
                  </Grid.Col>
                ))}
              </Grid>
            </div>
            
            <Group justify="flex-end" mt="md">
              <Button 
                variant="subtle" 
                onClick={() => setConnectionModal({ opened: false, sourceNode: null, targetNode: null, connection: null })}
                leftSection={<IconX size={16} />}
              >
                Cancelar
              </Button>
            </Group>
          </Stack>
        </Modal>

        {/* Modal para editar relaciones existentes */}
        <Modal
          opened={editRelationshipModal.opened}
          onClose={() => {
            setEditRelationshipModal({ opened: false, edge: null });
            setEditRelationshipForm({
              type: '',
              startDate: '',
              endDate: '',
              status: 'active',
              notes: '',
              intensity: 5
            });
          }}
          title="Editar Relación"
          size="lg"
        >
          <Stack spacing="md">
            {editRelationshipModal.edge && (
              <>
                <Text>
                  Editando relación entre: <strong>{editRelationshipModal.edge.data?.sourcePersonName}</strong> y <strong>{editRelationshipModal.edge.data?.targetPersonName}</strong>
                </Text>
                
                <Divider />
                
                <Select
                  label="Tipo de Relación"
                  placeholder="Selecciona el tipo de relación"
                  value={editRelationshipForm.type}
                  onChange={(value) => setEditRelationshipForm(prev => ({ ...prev, type: value }))}
                  data={relationshipTypes.map(type => ({
                    value: type.value,
                    label: `${getRelationshipLabel(type.value)} ${type.label}`
                  }))}
                  required
                />

                <Group grow>
                  <TextInput
                    label="Fecha de Inicio"
                    type="date"
                    value={editRelationshipForm.startDate}
                    onChange={(event) => setEditRelationshipForm(prev => ({ ...prev, startDate: event.currentTarget.value }))}
                  />
                  <TextInput
                    label="Fecha de Fin"
                    type="date"
                    value={editRelationshipForm.endDate}
                    onChange={(event) => setEditRelationshipForm(prev => ({ ...prev, endDate: event.currentTarget.value }))}
                  />
                </Group>

                <Select
                  label="Estado"
                  value={editRelationshipForm.status}
                  onChange={(value) => setEditRelationshipForm(prev => ({ ...prev, status: value }))}
                  data={[
                    { value: 'active', label: 'Activa' },
                    { value: 'inactive', label: 'Inactiva' },
                    { value: 'ended', label: 'Terminada' }
                  ]}
                />

                {/* Campo de características emocionales */}
                <MultiSelect
                  label="Características emocionales (opcional)"
                  description="Selecciona las características que describen esta relación"
                  placeholder="Selecciona características..."
                  data={[
                    { value: 'close', label: 'Cercanía' },
                    { value: 'distant', label: 'Distancia' },
                    { value: 'conflict', label: 'Conflicto' }
                  ]}
                  value={editRelationshipForm.characteristics || []}
                  onChange={(value) => setEditRelationshipForm(prev => ({ ...prev, characteristics: value }))}
                />

                {(editRelationshipForm.characteristics && editRelationshipForm.characteristics.length > 0) && (
                  <NumberInput
                    label="Intensidad (1-10)"
                    description="Nivel de intensidad de la relación emocional"
                    value={editRelationshipForm.intensity}
                    onChange={(value) => setEditRelationshipForm(prev => ({ ...prev, intensity: value }))}
                    min={1}
                    max={10}
                  />
                )}

                <Textarea
                  label="Notas"
                  placeholder="Notas adicionales sobre la relación..."
                  value={editRelationshipForm.notes}
                  onChange={(event) => setEditRelationshipForm(prev => ({ ...prev, notes: event.currentTarget.value }))}
                  minRows={3}
                />

                <Group justify="space-between" mt="md">
                  <Button 
                    variant="subtle" 
                    color="red"
                    onClick={() => {
                      // Eliminar relación
                      setEdges(edges => edges.filter(edge => edge.id !== editRelationshipModal.edge.id));
                      setEditRelationshipModal({ opened: false, edge: null });
                      notifications.show({
                        title: 'Relación eliminada',
                        message: 'La relación ha sido eliminada exitosamente',
                        color: 'red'
                      });
                    }}
                    leftSection={<IconTrash size={16} />}
                  >
                    Eliminar
                  </Button>
                  
                  <Group>
                    <Button 
                      variant="subtle" 
                      onClick={() => {
                        setEditRelationshipModal({ opened: false, edge: null });
                        setEditRelationshipForm({
                          type: '',
                          startDate: '',
                          endDate: '',
                          status: 'active',
                          notes: '',
                          intensity: 5
                        });
                      }}
                    >
                      Cancelar
                    </Button>
                    <Button 
                      onClick={() => {
                        // Actualizar relación
                        updateRelationship();
                      }}
                      leftSection={<IconEdit size={16} />}
                    >
                      Actualizar
                    </Button>
                  </Group>
                </Group>
              </>
            )}
          </Stack>
        </Modal>

        {/* Modal para editar persona */}
        <Modal
          opened={editPersonModal}
          onClose={() => {
            setEditPersonModal(false);
            setEditingPerson(null);
          }}
          title="Editar Persona"
          size="md"
        >
          {editingPerson && (
            <Stack gap="md">
              <TextInput
                label="Nombre completo"
                placeholder="Ingresa el nombre"
                value={editingPerson.name || ''}
                onChange={(e) => setEditingPerson({ ...editingPerson, name: e.target.value })}
                required
              />
              
              <Select
                label="Género"
                value={editingPerson.gender || ''}
                onChange={(value) => setEditingPerson({ ...editingPerson, gender: value })}
                data={[
                  { value: 'male', label: 'Masculino' },
                  { value: 'female', label: 'Femenino' },
                  { value: 'other', label: 'Otro' }
                ]}
              />

              <Group grow>
                <NumberInput
                  label="Año de nacimiento"
                  placeholder="1990"
                  value={editingPerson.birthYear || editingPerson.birth || ''}
                  onChange={(value) => setEditingPerson({ ...editingPerson, birthYear: value, birth: value })}
                />
                
                <NumberInput
                  label="Año de muerte"
                  placeholder="Opcional"
                  value={editingPerson.deathYear || editingPerson.death || ''}
                  onChange={(value) => setEditingPerson({ ...editingPerson, deathYear: value, death: value })}
                  disabled={!editingPerson.isDead && !editingPerson.death}
                />
              </Group>

              <Switch
                label="Persona fallecida"
                checked={editingPerson.isDead || !!editingPerson.death}
                onChange={(e) => {
                  const isDead = e.currentTarget.checked;
                  setEditingPerson({ 
                    ...editingPerson, 
                    isDead,
                    death: isDead ? editingPerson.death || editingPerson.deathYear : '',
                    deathYear: isDead ? editingPerson.deathYear || editingPerson.death : ''
                  });
                }}
              />

              <Switch
                label="Paciente identificado (doble borde)"
                checked={editingPerson.patient || false}
                onChange={(e) => setEditingPerson({ ...editingPerson, patient: e.currentTarget.checked })}
              />
              
              <Group justify="flex-end" gap="sm">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditPersonModal(false);
                    setEditingPerson(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button onClick={updatePerson}>
                  Guardar Cambios
                </Button>
              </Group>
            </Stack>
          )}
        </Modal>
      </Box>
    </AppShell>
  );
}

// Componente principal que envuelve con ReactFlowProvider
function App() {
  return (
    <ReactFlowProvider>
      <GenogramFlow />
    </ReactFlowProvider>
  );
}

export default App;
