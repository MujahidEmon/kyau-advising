import RoleTabs from "../../src/components/navigation/RoleTabs";

const tabs = [
  { name: "home", title: "Home", icon: "home-outline" },
  { name: "results", title: "Academic", icon: "school-outline" },
  { name: "notices", title: "Notices", icon: "notifications-outline" },
  { name: "profile", title: "Profile", icon: "person-outline" },
];

export default function StudentLayout() {
  return <RoleTabs role="student" tabs={tabs} />;
}
