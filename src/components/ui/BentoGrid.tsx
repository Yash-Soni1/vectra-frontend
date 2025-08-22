interface FeatureProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

export const BentoGrid: React.FC<{ features: FeatureProps[] }> = ({ features }) => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 p-6">
      {features.map((f, i) => (
        <div key={i} className="p-6 rounded-2xl bg-white shadow hover:shadow-lg transition">
          <div className="text-blue-600 text-3xl mb-3">{f.icon}</div>
          <h3 className="text-lg font-semibold">{f.title}</h3>
          <p className="text-gray-600 text-sm mt-2">{f.description}</p>
        </div>
      ))}
    </div>
  );
};
