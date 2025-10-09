import MainLayout from "@/components/layout/MainLayout";

const ChildrenPage = () => {
  const breadcrumbs = [{ label: "Children" }];

  return (
    <MainLayout breadcrumbs={breadcrumbs}>
      <h1>Children</h1>
    </MainLayout>
  );
};

export default ChildrenPage;
