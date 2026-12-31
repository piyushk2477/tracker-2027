const Bar = ({ value, area }) => (
  <div className="bar">
    <i className={area} style={{ width: (value || 0) * 100 + '%' }} />
  </div>
);

export default Bar;
