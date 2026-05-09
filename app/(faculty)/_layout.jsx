import RoleTabs from "../../src/components/navigation/RoleTabs";

const tabs = [
  { name: "home", title: "Home", icon: "grid-outline" },
  { name: "students", title: "Students", icon: "people-outline" },
  { name: "notifications", title: "Alerts", icon: "notifications-outline" },
  { name: "profile", title: "Profile", icon: "person-outline" },
  { name: "meetings", href: null },
];

export default function FacultyLayout() {
  return <RoleTabs role="faculty" tabs={tabs} />;
}
