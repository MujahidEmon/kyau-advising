import RoleTabs from "../../src/components/navigation/RoleTabs";

const tabs = [
  { name: "home", title: "Home", icon: "home-outline" },
  { name: "assign", title: "Assign", icon: "people-outline" },
  { name: "faculty", title: "Faculty", icon: "school-outline" },
  { name: "students", title: "Students", icon: "person-add-outline" },
  { name: "manage", href: null },
];

export default function AdminLayout() {
  return <RoleTabs role="superAdmin" tabs={tabs} />;
}
