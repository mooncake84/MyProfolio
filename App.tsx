import React, { useState, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Animated,
  useWindowDimensions,
  Linking,
  StatusBar,
  TextInput,
  Alert,
  Platform,
  Modal,
} from "react-native";
import { PROFILE_DATA, Project } from "./src/data/portfolioData";
import ProjectCard from "./src/components/ProjectCard";
import StatCard from "./src/components/StatCard";

type ProjectFormData = Pick<Project, "name" | "description" | "technologies">;

function EditProjectModal({
  visible,
  project,
  onCancel,
  onSave,
}: {
  visible: boolean;
  project: Project | null;
  onCancel: () => void;
  onSave: (data: ProjectFormData) => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [technologies, setTechnologies] = useState("");

  useEffect(() => {
    setName(project?.name ?? "");
    setDescription(project?.description ?? "");
    setTechnologies(project?.technologies.join(", ") ?? "");
  }, [project, visible]);

  const save = () => {
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onSave({
      name: trimmedName,
      description: description.trim(),
      technologies: technologies
        .split(",")
        .map((technology) => technology.trim())
        .filter(Boolean),
    });
  };

  const inputStyle = {
    backgroundColor: "#313244",
    color: "#CDD6F4",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  } as const;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: 24,
          backgroundColor: "rgba(0,0,0,0.7)",
        }}
      >
        <View
          style={{ backgroundColor: "#181825", padding: 20, borderRadius: 12 }}
        >
          <Text
            style={{
              color: "#CDD6F4",
              fontSize: 18,
              fontWeight: "bold",
              marginBottom: 16,
            }}
          >
            {project ? "Editar proyecto" : "Agregar proyecto"}
          </Text>
          <TextInput
            style={inputStyle}
            value={name}
            onChangeText={setName}
            placeholder="Nombre"
            placeholderTextColor="#A6ADC8"
          />
          <TextInput
            style={[inputStyle, { minHeight: 80, textAlignVertical: "top" }]}
            value={description}
            onChangeText={setDescription}
            placeholder="Descripción"
            placeholderTextColor="#A6ADC8"
            multiline
          />
          <TextInput
            style={inputStyle}
            value={technologies}
            onChangeText={setTechnologies}
            placeholder="Tecnologías (separadas por comas)"
            placeholderTextColor="#A6ADC8"
          />
          <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
            <TouchableOpacity
              onPress={onCancel}
              style={{ padding: 10, marginRight: 8 }}
            >
              <Text style={{ color: "#A6ADC8" }}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={save} style={{ padding: 10 }}>
              <Text style={{ color: "#CBA6F7", fontWeight: "bold" }}>
                Guardar
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&auto=format&fit=crop&q=60";

export default function App() {
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const isWideLayout = width >= 768 || (isLandscape && width >= 600);
  const [menuVisible, setMenuVisible] = useState<boolean>(false);
  const [selectedSection, setSelectedSection] = useState<string>("home");
  const [projectSearch, setProjectSearch] = useState<string>("");

  // --- Ejercicio 1: proyectos administrados con useState ---
  const [projects, setProjects] = useState<Project[]>(PROFILE_DATA.projects);
  // Se guarda solo el id; el proyecto se obtiene del arreglo actualizado,
  // así el detalle siempre muestra los cambios al instante.
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null,
  );
  const selectedProject =
    projects.find((p) => p.id === selectedProjectId) ?? null;

  // Modal de agregar / editar
  const [editorVisible, setEditorVisible] = useState<boolean>(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Animación del menú lateral (Drawer)
  const menuAnimation = useRef(new Animated.Value(-280)).current;

  useEffect(() => {
    Animated.timing(menuAnimation, {
      toValue: menuVisible ? 0 : -280,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [menuVisible]);

  const navigate = (section: string) => {
    setSelectedSection(section);
    setSelectedProjectId(null);
    setMenuVisible(false);
  };

  const openLink = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      console.log("No se pudo abrir:", error);
    }
  };

  // --- ADMINISTRACIÓN DE PROYECTOS ---
  const openEditor = (project: Project | null) => {
    setEditingProject(project);
    setEditorVisible(true);
  };

  const closeEditor = () => {
    setEditorVisible(false);
    setEditingProject(null);
  };

  const handleSaveProject = (data: ProjectFormData) => {
    if (editingProject) {
      // Editar: map() crea un arreglo nuevo, no modifica el original
      setProjects((prev) =>
        prev.map((p) =>
          p.id === editingProject.id
            ? {
                ...p,
                name: data.name,
                description: data.description,
                technologies: data.technologies,
              }
            : p,
        ),
      );
    } else {
      // Agregar: se crea un arreglo nuevo con el proyecto al final
      const newProject: Project = {
        id: Date.now().toString(),
        name: data.name,
        description: data.description,
        technologies: data.technologies,
        image: DEFAULT_IMAGE,
        url: PROFILE_DATA.contact.github,
      };
      setProjects((prev) => [...prev, newProject]);
    }
    closeEditor();
  };

  const deleteProject = (id: string) => {
    // filter() devuelve un arreglo nuevo sin el proyecto eliminado
    setProjects((prev) => prev.filter((p) => p.id !== id));
    // Si se estaba viendo ese proyecto en detalle, regresa al catálogo
    if (selectedProjectId === id) {
      setSelectedProjectId(null);
    }
  };

  const confirmDelete = (project: Project) => {
    const message = `¿Seguro que deseas eliminar "${project.name}"?`;
    if (Platform.OS === "web") {
      // Alert.alert con botones no funciona en navegador
      if (window.confirm(message)) deleteProject(project.id);
      return;
    }
    Alert.alert("Eliminar proyecto", message, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: () => deleteProject(project.id),
      },
    ]);
  };

  // --- RENDERIZADO DE SECCIONES ---
  const renderHome = () => (
    <View style={styles.sectionContainer}>
      <View
        style={[styles.homeContent, isWideLayout && styles.homeContentWide]}
      >
        <Image
          source={require("./assets/yoxd.jpg")}
          style={[styles.profileImage, isWideLayout && styles.profileImageWide]}
        />
        <View
          style={[
            styles.homeText,
            isWideLayout ? styles.homeTextWide : styles.homeTextNarrow,
          ]}
        >
          <Text style={styles.title}>{PROFILE_DATA.name}</Text>
          <Text style={styles.subtitle}>{PROFILE_DATA.role}</Text>
          <Text style={styles.description}>{PROFILE_DATA.bio}</Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigate("projects")}
          >
            <Text style={styles.primaryButtonText}>Ver Proyectos</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderAbout = () => (
    <View style={styles.sectionContainer}>
      <View
        style={[styles.aboutContent, isWideLayout && styles.aboutContentWide]}
      >
        <View style={[styles.card, isWideLayout && styles.aboutColumn]}>
          <Text style={styles.cardTitle}>Perfil Profesional</Text>
          <Text style={styles.cardText}>{PROFILE_DATA.bio}</Text>
          <Text style={styles.cardTitle}>Ubicación</Text>
          <Text style={styles.cardText}>{PROFILE_DATA.location}</Text>
        </View>

        <View style={[styles.skillsCard, isWideLayout && styles.aboutColumn]}>
          <Text style={styles.headerTitle}>Habilidades y Tecnologías</Text>
          <View style={styles.skillsContainer}>
            {PROFILE_DATA.skills.map((skill, index) => (
              <View key={index} style={styles.skillBadge}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>
    </View>
  );

  const renderProjects = () => {
    const searchTerm = projectSearch.trim().toLocaleLowerCase();
    const filteredProjects = projects.filter((project) =>
      project.name.toLocaleLowerCase().includes(searchTerm),
    );

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.headerTitle}>Catálogo de Proyectos</Text>

        <TouchableOpacity
          style={styles.addButton}
          onPress={() => openEditor(null)}
        >
          <Text style={styles.addButtonText}>+ Agregar proyecto</Text>
        </TouchableOpacity>

        <View style={styles.projectSearchContainer}>
          <TextInput
            style={styles.projectSearchInput}
            value={projectSearch}
            onChangeText={setProjectSearch}
            placeholder="Buscar proyecto por nombre"
            placeholderTextColor="#A6ADC8"
            accessibilityLabel="Buscar proyectos por nombre"
            returnKeyType="search"
          />
          <TouchableOpacity
            style={styles.clearSearchButton}
            onPress={() => setProjectSearch("")}
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
          >
            <Text style={styles.clearSearchButtonText}>Limpiar</Text>
          </TouchableOpacity>
        </View>

        {projects.length === 0 ? (
          <Text style={styles.noProjectsText}>
            El catálogo está vacío. No hay proyectos registrados.
          </Text>
        ) : filteredProjects.length === 0 ? (
          <Text style={styles.noProjectsText}>
            No se encontraron proyectos con ese nombre.
          </Text>
        ) : (
          <View
            style={[styles.projectList, isWideLayout && styles.projectListWide]}
          >
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                isWide={isWideLayout}
                onPress={() => setSelectedProjectId(project.id)}
                onEdit={() => openEditor(project)}
                onDelete={() => confirmDelete(project)}
              />
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderProjectDetail = () => {
    if (!selectedProject) return null;
    return (
      <View style={styles.sectionContainer}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => setSelectedProjectId(null)}
        >
          <Text style={styles.backButtonText}>← Volver al catálogo</Text>
        </TouchableOpacity>

        <Image
          source={{ uri: selectedProject.image }}
          style={[styles.detailImage, isWideLayout && styles.detailImageWide]}
        />
        <Text style={styles.title}>{selectedProject.name}</Text>
        <Text style={styles.description}>{selectedProject.description}</Text>

        <Text style={styles.cardTitle}>Tecnologías utilizadas:</Text>
        <View style={styles.skillsContainer}>
          {selectedProject.technologies.map((tech, idx) => (
            <View key={idx} style={styles.skillBadge}>
              <Text style={styles.skillText}>{tech}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={() => openLink(selectedProject.url)}
        >
          <Text style={styles.primaryButtonText}>
            Ver Repositorio en GitHub
          </Text>
        </TouchableOpacity>

        <View style={styles.detailActions}>
          <TouchableOpacity
            style={styles.editDetailButton}
            onPress={() => openEditor(selectedProject)}
          >
            <Text style={styles.editDetailText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteDetailButton}
            onPress={() => confirmDelete(selectedProject)}
          >
            <Text style={styles.deleteDetailText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // --- Ejercicio 2: estadísticas calculadas desde el arreglo projects ---
  const renderStats = () => {
    const total = projects.length;

    const hasTech = (project: Project, tech: string) =>
      project.technologies.some(
        (t) => t.trim().toLowerCase() === tech.toLowerCase(),
      );

    // Todas las tecnologías de todos los proyectos en un solo arreglo
    const allTechs = projects.flatMap((p) =>
      p.technologies.map((t) => t.trim()).filter((t) => t.length > 0),
    );

    // Tecnologías diferentes (Set elimina repetidos)
    const uniqueTechs = new Set(allTechs).size;

    // Frecuencia de cada tecnología con reduce()
    const counts = allTechs.reduce<Record<string, number>>((acc, tech) => {
      acc[tech] = (acc[tech] ?? 0) + 1;
      return acc;
    }, {});
    const topTech = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

    // Proyectos con React Native
    const reactNativeCount = projects.filter((p) =>
      hasTech(p, "React Native"),
    ).length;

    // Porcentaje con TypeScript
    const typeScriptCount = projects.filter((p) =>
      hasTech(p, "TypeScript"),
    ).length;
    const typeScriptPercent =
      total > 0 ? Math.round((typeScriptCount / total) * 100) : 0;

    return (
      <View style={styles.sectionContainer}>
        <Text style={styles.headerTitle}>Estadísticas de ProFolio</Text>

        {total === 0 ? (
          <Text style={styles.noProjectsText}>
            No hay proyectos registrados para calcular estadísticas.
          </Text>
        ) : (
          <View
            style={[styles.statsGrid, isWideLayout && styles.statsGridWide]}
          >
            <StatCard
              title="Total de proyectos"
              value={total}
              isWide={isWideLayout}
            />
            <StatCard
              title="Tecnologías diferentes"
              value={uniqueTechs}
              isWide={isWideLayout}
            />
            <StatCard
              title="Tecnología más usada"
              value={topTech ? topTech[0] : "—"}
              subtitle={
                topTech
                  ? `Aparece en ${topTech[1]} ${
                      topTech[1] === 1 ? "proyecto" : "proyectos"
                    }`
                  : undefined
              }
              isWide={isWideLayout}
            />
            <StatCard
              title="Proyectos con React Native"
              value={reactNativeCount}
              isWide={isWideLayout}
            />
            <StatCard
              title="Proyectos con TypeScript"
              value={`${typeScriptPercent}%`}
              subtitle={`${typeScriptCount} de ${total}`}
              isWide={isWideLayout}
            />
          </View>
        )}
      </View>
    );
  };

  const renderContact = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.headerTitle}>Contacto y Medios</Text>

      <TouchableOpacity
        style={styles.contactItem}
        onPress={() => openLink(`mailto:${PROFILE_DATA.contact.email}`)}
      >
        <Text style={styles.contactLabel}>Correo Electrónico:</Text>
        <Text style={styles.contactValue}>{PROFILE_DATA.contact.email}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.contactItem}
        onPress={() => openLink(PROFILE_DATA.contact.github)}
      >
        <Text style={styles.contactLabel}>GitHub:</Text>
        <Text style={styles.contactValue}>github.com/Mooncake84</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.contactItem}
        onPress={() => openLink(PROFILE_DATA.contact.linkedin)}
      >
        <Text style={styles.contactLabel}>LinkedIn:</Text>
        <Text style={styles.contactValue}>Ver perfil profesional</Text>
      </TouchableOpacity>

      {/* Nuevo botón para descargar/visualizar CV en PDF */}
      <TouchableOpacity
        style={styles.cvButton}
        onPress={() => openLink(PROFILE_DATA.contact.cv)}
      >
        <Text style={styles.cvButtonText}>📄 Ver / Descargar CV (PDF)</Text>
      </TouchableOpacity>
    </View>
  );

  const renderSection = () => {
    if (selectedProject) {
      return renderProjectDetail();
    }
    switch (selectedSection) {
      case "home":
        return renderHome();
      case "about":
        return renderAbout();
      case "projects":
        return renderProjects();
      case "stats":
        return renderStats();
      case "contact":
        return renderContact();
      default:
        return <Text>Sección no encontrada</Text>;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header Superior */}
      <View style={styles.headerBar}>
        <TouchableOpacity
          onPress={() => setMenuVisible(true)}
          style={styles.menuIconContainer}
        >
          <Text style={styles.menuIconText}>≡</Text>
        </TouchableOpacity>
        <Text style={styles.headerAppTitle}>ProFolio</Text>
      </View>

      {/* Contenido Principal con Scroll */}
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: width < 360 ? 12 : isWideLayout ? 32 : 20,
          },
        ]}
      >
        {renderSection()}
      </ScrollView>

      {/* Menú Lateral (Drawer) Animado */}
      <Animated.View
        style={[
          styles.drawer,
          {
            width: Math.min(280, width * 0.85),
            paddingTop: isLandscape ? 20 : 50,
            transform: [{ translateX: menuAnimation }],
          },
        ]}
      >
        <View style={styles.drawerHeader}>
          <Text style={styles.drawerHeaderText}>Menú de Navegación</Text>
          <TouchableOpacity onPress={() => setMenuVisible(false)}>
            <Text style={styles.closeDrawerText}>✕</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => navigate("home")}
        >
          <Text style={styles.drawerItemText}>🏠 Inicio</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => navigate("about")}
        >
          <Text style={styles.drawerItemText}>👤 Perfil y Skills</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => navigate("projects")}
        >
          <Text style={styles.drawerItemText}>💼 Proyectos</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => navigate("stats")}
        >
          <Text style={styles.drawerItemText}>📊 Estadísticas</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.drawerItem}
          onPress={() => navigate("contact")}
        >
          <Text style={styles.drawerItemText}>📞 Contacto</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Modal para agregar / editar proyectos */}
      <EditProjectModal
        visible={editorVisible}
        project={editingProject}
        onCancel={closeEditor}
        onSave={handleSaveProject}
      />

      {/* Barra de Navegación Inferior (Bottom Navigation) */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigate("home")}
        >
          <Text
            style={[
              styles.navText,
              selectedSection === "home" && styles.navTextActive,
            ]}
          >
            Inicio
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigate("about")}
        >
          <Text
            style={[
              styles.navText,
              selectedSection === "about" && styles.navTextActive,
            ]}
          >
            Perfil
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigate("projects")}
        >
          <Text
            style={[
              styles.navText,
              selectedSection === "projects" && styles.navTextActive,
            ]}
          >
            Proyectos
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigate("stats")}
        >
          <Text
            style={[
              styles.navText,
              selectedSection === "stats" && styles.navTextActive,
            ]}
          >
            Stats
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => navigate("contact")}
        >
          <Text
            style={[
              styles.navText,
              selectedSection === "contact" && styles.navTextActive,
            ]}
          >
            Contacto
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#11111B",
  },
  headerBar: {
    height: 60,
    backgroundColor: "#181825",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#313244",
  },
  menuIconContainer: {
    padding: 8,
  },
  cvButton: {
    backgroundColor: "#A6E3A1",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 6,
  },
  cvButtonText: {
    color: "#11111B",
    fontSize: 15,
    fontWeight: "bold",
  },
  menuIconText: {
    fontSize: 24,
    color: "#CBA6F7",
    fontWeight: "bold",
  },
  headerAppTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#CDD6F4",
    marginLeft: 16,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 100,
  },
  sectionContainer: {
    width: "100%",
    maxWidth: 1000,
    alignSelf: "center",
    alignItems: "center",
  },
  homeContent: {
    width: "100%",
    alignItems: "center",
  },
  homeContentWide: {
    flexDirection: "row",
    justifyContent: "center",
    paddingVertical: 24,
  },
  homeText: {
    alignItems: "center",
  },
  homeTextWide: {
    flex: 1,
  },
  homeTextNarrow: {
    width: "100%",
  },
  profileImage: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: "#CBA6F7",
  },
  profileImageWide: {
    width: 160,
    height: 160,
    marginRight: 24,
    marginBottom: 0,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#CDD6F4",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 15,
    color: "#CBA6F7",
    marginBottom: 14,
    textAlign: "center",
  },
  description: {
    fontSize: 14,
    color: "#BAC2DE",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#CDD6F4",
    alignSelf: "flex-start",
    marginBottom: 14,
  },
  card: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#313244",
  },
  aboutContent: {
    width: "100%",
  },
  aboutContentWide: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "stretch",
  },
  aboutColumn: {
    width: "48%",
  },
  skillsCard: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#313244",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#F5C2E7",
    marginBottom: 6,
  },
  cardText: {
    fontSize: 14,
    color: "#BAC2DE",
    marginBottom: 12,
    lineHeight: 18,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    marginBottom: 16,
  },
  skillBadge: {
    backgroundColor: "#313244",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  skillText: {
    color: "#89DCEB",
    fontSize: 13,
    fontWeight: "600",
  },
  projectList: {
    width: "100%",
  },
  projectListWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  projectSearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginBottom: 16,
  },
  projectSearchInput: {
    flex: 1,
    minWidth: 0,
    backgroundColor: "#1E1E2E",
    color: "#CDD6F4",
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#313244",
    fontSize: 14,
  },
  clearSearchButton: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginLeft: 8,
    borderRadius: 10,
    backgroundColor: "#313244",
  },
  clearSearchButtonText: {
    color: "#89DCEB",
    fontSize: 14,
    fontWeight: "600",
  },
  noProjectsText: {
    width: "100%",
    color: "#A6ADC8",
    fontSize: 14,
    textAlign: "center",
    paddingVertical: 20,
  },
  detailImage: {
    width: "100%",
    height: 180,
    borderRadius: 12,
    marginBottom: 16,
  },
  detailImageWide: {
    height: 280,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  backButtonText: {
    color: "#89DCEB",
    fontSize: 15,
    fontWeight: "600",
  },
  primaryButton: {
    backgroundColor: "#CBA6F7",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginTop: 10,
  },
  primaryButtonText: {
    color: "#11111B",
    fontWeight: "bold",
    fontSize: 15,
  },
  contactItem: {
    backgroundColor: "#1E1E2E",
    width: "100%",
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#313244",
  },
  contactLabel: {
    color: "#F5C2E7",
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 4,
  },
  contactValue: {
    color: "#89DCEB",
    fontSize: 15,
  },
  drawer: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: "#181825",
    zIndex: 100,
    paddingTop: 50,
    paddingHorizontal: 20,
    borderRightWidth: 1,
    borderRightColor: "#313244",
  },
  drawerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  drawerHeaderText: {
    color: "#CDD6F4",
    fontSize: 16,
    fontWeight: "bold",
  },
  closeDrawerText: {
    color: "#F38BA8",
    fontSize: 18,
    fontWeight: "bold",
  },
  drawerItem: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#313244",
  },
  drawerItemText: {
    color: "#CDD6F4",
    fontSize: 16,
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: "#181825",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#313244",
    elevation: 10,
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  navText: {
    color: "#A6ADC8",
    fontSize: 12,
    fontWeight: "600",
  },
  navTextActive: {
    color: "#CBA6F7",
    fontWeight: "bold",
  },
  addButton: {
    alignSelf: "flex-start",
    backgroundColor: "#CBA6F7",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 20,
    marginBottom: 14,
  },
  addButtonText: {
    color: "#11111B",
    fontWeight: "bold",
    fontSize: 14,
  },
  detailActions: {
    flexDirection: "row",
    marginTop: 14,
  },
  editDetailButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#313244",
    marginRight: 10,
  },
  editDetailText: {
    color: "#89DCEB",
    fontWeight: "bold",
  },
  deleteDetailButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: "#313244",
  },
  deleteDetailText: {
    color: "#F38BA8",
    fontWeight: "bold",
  },
  statsGrid: {
    width: "100%",
  },
  statsGridWide: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
});
