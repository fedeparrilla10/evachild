import MainLayout from "@/components/layout/MainLayout";

const Dashboard = () => {
  const breadcrumbs = [{ label: "Dashboard" }];

  return (
    <MainLayout breadcrumbs={breadcrumbs}>
      <div>Dashboard Page</div>
    </MainLayout>
  );
};

export default Dashboard;
