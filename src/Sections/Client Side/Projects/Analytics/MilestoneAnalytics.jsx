import TableComponent from "../../../../utils/table/TableComponent"


const MilestoneAnalytics = ({tableBodyList}) => {
    const tableHeadList = ['Milestone', 'Due Date', 'Progress', 'Status']
  return (
    <TableComponent tableHeadList={tableHeadList} tableBodyList={tableBodyList} />
  )
}

export default MilestoneAnalytics